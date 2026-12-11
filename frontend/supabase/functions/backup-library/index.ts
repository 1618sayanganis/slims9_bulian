import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { TABLES, allowedRole, mediaFields, mediaUrls, storageObject, nextWatermark } from "./logic.ts";

const PRIVATE_BUCKET = "library-backup-private";
const PUBLIC_BUCKET = "library-backup-media";
const STATE_PATH = "control/state.json";
type State = { table: number; cursor: string | null; since: string | null; startedAt: string; completedAt: string | null };
const StateSchema = z.object({ table: z.number().int().min(0).max(TABLES.length - 1), cursor: z.string().uuid().nullable(), since: z.string().datetime().nullable(), startedAt: z.string().datetime(), completedAt: z.string().datetime().nullable() });
const BodySchema = z.object({ action: z.enum(["sync", "status"]).default("sync") }).strict();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const freshState = (): State => ({ table: 0, cursor: null, since: null, startedAt: new Date().toISOString(), completedAt: null });
const hash = async (value: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)))].map(byte => byte.toString(16).padStart(2, "0")).join("");

Deno.serve(async request => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Use POST" }, 405);
  let release: (() => Promise<void>) | undefined;
  try {
    const sourceUrl = Deno.env.get("SUPABASE_URL");
    const sourceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!sourceUrl || !sourceKey) return json({ error: "Source configuration unavailable" }, 503);
    const source = createClient(sourceUrl, sourceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Authentication required" }, 401);
    const schedulerToken = Deno.env.get("BACKUP_SCHEDULER_TOKEN");
    const scheduled = schedulerToken && (await hash(token)) === (await hash(schedulerToken));
    if (!scheduled) {
      const { data, error } = await source.auth.getUser(token);
      if (error || !data.user) return json({ error: "Invalid session" }, 401);
      const { data: roles, error: roleError } = await source.from("user_roles").select("role").eq("user_id", data.user.id);
      if (roleError || !allowedRole(roles ?? [])) return json({ error: "Administrator access required" }, 403);
    }
    const parsed = BodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return json({ error: "Expected action: sync or status" }, 400);
    const targetUrl = Deno.env.get("BACKUP_SUPABASE_URL");
    const targetKey = Deno.env.get("BACKUP_SUPABASE_SERVICE_ROLE_KEY");
    if (!targetUrl || !targetKey) return json({ error: "Destination secrets are not configured" }, 503);
    const targetOrigin = new URL(targetUrl);
    if (targetOrigin.protocol !== "https:" || targetOrigin.origin === new URL(sourceUrl).origin || targetOrigin.pathname !== "/") return json({ error: "Destination must be a different HTTPS project origin" }, 400);
    const target = createClient(targetUrl, targetKey, { auth: { persistSession: false, autoRefreshToken: false } });
    for (const [bucket, isPublic] of [[PRIVATE_BUCKET, false], [PUBLIC_BUCKET, true]] as const) {
      const { data, error } = await target.storage.getBucket(bucket);
      if (error) {
        const created = await target.storage.createBucket(bucket, { public: isPublic, fileSizeLimit: 52428800 });
        if (created.error) throw new Error(`Cannot prepare destination bucket ${bucket}: ${created.error.message}`);
      } else if (data.public !== isPublic) {
        throw new Error(`Destination bucket ${bucket} has an unsafe or incompatible visibility setting`);
      }
    }
    async function loadState(): Promise<State> {
      const { data, error } = await target.storage.from(PRIVATE_BUCKET).download(STATE_PATH);
      if (error) {
        if (String(error.statusCode) === "404" || error.message === "Object not found") return freshState();
        throw new Error(`Cannot read backup checkpoint: ${error.message}`);
      }
      return StateSchema.parse(JSON.parse(await data.text()));
    }
    let state = await loadState();
    if (parsed.data.action === "status") return json({ state, nextTable: TABLES[state.table] });
    // Atomic, create-only Storage object prevents overlapping workers. Never steal a lock automatically.
    const locked = await target.storage.from(PRIVATE_BUCKET).upload("control/worker.lock", JSON.stringify({ startedAt: new Date().toISOString() }), { contentType: "application/json", upsert: false });
    if (locked.error) return json({ error: "Backup already running, or its lock needs administrator recovery" }, 409);
    release = async () => { await target.storage.from(PRIVATE_BUCKET).remove(["control/worker.lock"]); };
    state = await loadState();
    if (state.completedAt) state = { ...freshState(), since: nextWatermark(state.startedAt) };
    const table = TABLES[state.table];
    // Probe the destination schema before downloading media; service keys cannot create SQL tables.
    const probe = await target.from(table).select("id").limit(1);
    if (probe.error) throw new Error(`Destination table ${table} is not ready: ${probe.error.message}. Apply the backup schema first.`);
    let query = source.from(table).select("*").order("id").limit(100);
    if (state.cursor) query = query.gt("id", state.cursor);
    if (state.since && ["members", "books", "articles"].includes(table)) query = query.gte("updated_at", state.since);
    const { data: rows, error } = await query;
    if (error) throw new Error(`Cannot read ${table}: ${error.message}`);
    const deadline = Date.now() + 40000;
    let processed = 0;
    let copiedMedia = 0;
    async function saveState() {
      const saved = await target.storage.from(PRIVATE_BUCKET).upload(STATE_PATH, JSON.stringify(state), { contentType: "application/json", upsert: true });
      if (saved.error) throw new Error(`Cannot save progress: ${saved.error.message}`);
    }
    async function mirror(url: string, row: Record<string, unknown>): Promise<string> {
      const originObject = storageObject(url, sourceUrl as string);
      // External sources are copied too, but arbitrary private/network URLs are never fetched.
      const parsedUrl = new URL(url);
      if (!originObject && (parsedUrl.protocol !== "https:" || !/\.[a-z]{2,}$/i.test(parsedUrl.hostname) || /^(localhost|.*\.local|.*\.internal)$/i.test(parsedUrl.hostname))) throw new Error("Unsupported media source; backup stopped without advancing this row");
      const bucket = table === "members" ? PRIVATE_BUCKET : PUBLIC_BUCKET;
      const path = `media/${table}/${row.id}/${await hash(`${url}|${row.updated_at ?? ""}`)}`;
      const existing = await target.storage.from(bucket).list(`media/${table}/${row.id}`, { search: path.split("/").at(-1), limit: 1 });
      if (existing.error) throw new Error(`Cannot inspect destination media: ${existing.error.message}`);
      if (!existing.data?.length) {
        let blob: Blob;
        if (originObject) {
          const result = await source.storage.from(originObject.bucket).download(originObject.path);
          if (result.error || !result.data) throw new Error(`Source media unavailable for ${table}/${row.id}; row retained for retry`);
          blob = result.data;
        } else {
          const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: "error" });
          if (!response.ok) throw new Error(`External media returned ${response.status}; row retained for retry`);
          const length = Number(response.headers.get("content-length"));
          if (!length || length > 52428800) throw new Error("External media size is unknown or exceeds 50MB");
          blob = await response.blob();
        }
        if (blob.size > 52428800) throw new Error("Media exceeds 50MB; row retained for retry");
        const uploaded = await target.storage.from(bucket).upload(path, blob, { contentType: blob.type || "application/octet-stream", upsert: true });
        if (uploaded.error) throw new Error(`Media copy failed: ${uploaded.error.message}`);
        copiedMedia++;
      }
      const encoded = path.split("/").map(encodeURIComponent).join("/");
      return `${targetOrigin.origin}/storage/v1/object/${table === "members" ? "authenticated" : "public"}/${bucket}/${encoded}`;
    }
    for (const original of rows ?? []) {
      if (Date.now() >= deadline) break;
      const row: Record<string, unknown> = { ...original };
      for (const field of mediaFields(table)) {
        const value = row[field];
        if (typeof value !== "string" || !value) continue;
        let rewritten = value;
        for (const url of mediaUrls(value, field === "content")) {
          const copied = await mirror(url.replace(/&amp;/g, "&"), row);
          rewritten = rewritten.split(url).join(copied);
        }
        if (field === "content") rewritten = rewritten.replace(/\s(?:srcset|sizes)=["'][^"']*["']/gi, "");
        row[field] = rewritten;
      }
      const write = await target.from(table).upsert(row, { onConflict: "id" });
      if (write.error) throw new Error(`Cannot save ${table}/${row.id}: ${write.error.message}`);
      // Also keep a private, independent JSON copy for recovery, with no source-media dependencies.
      const snapshot = await target.storage.from(PRIVATE_BUCKET).upload(`records/${table}/${row.id}.json`, JSON.stringify(row), { contentType: "application/json", upsert: true });
      if (snapshot.error) throw new Error(`Snapshot failed: ${snapshot.error.message}`);
      state.cursor = String(row.id);
      await saveState();
      processed++;
    }
    if (processed === (rows?.length ?? 0) && (rows?.length ?? 0) < 100) {
      state.cursor = null;
      state.table++;
      if (state.table === TABLES.length) { state.table = 0; state.completedAt = new Date().toISOString(); }
      await saveState();
    }
    return json({ success: true, table, processed, copiedMedia, cycleComplete: Boolean(state.completedAt), nextTable: TABLES[state.table] });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Backup failed; progress retained" }, 502);
  } finally {
    await release?.();
  }
});