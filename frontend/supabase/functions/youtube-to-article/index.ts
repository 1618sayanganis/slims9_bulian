import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return /^[\w-]{11}$/.test(url.trim()) ? url.trim() : null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function fetchWatchPage(videoId: string): Promise<string> {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=id`, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      "Accept-Language": "id,en;q=0.8",
    },
  });
  return res.ok ? await res.text() : "";
}

type CaptionTrack = { baseUrl: string; languageCode?: string };

// InnerTube (client resmi Android) — jauh lebih andal dari scraping HTML saat diakses dari server
async function fetchPlayerData(
  videoId: string,
): Promise<{ tracks: CaptionTrack[]; description: string; title: string; author: string }> {
  const clients = [
    { clientName: "ANDROID", clientVersion: "19.09.37", androidSdkVersion: 30 },
    { clientName: "WEB", clientVersion: "2.20240401.00.00" },
  ];
  for (const client of clients) {
    try {
      const res = await fetch(
        "https://www.youtube.com/youtubei/v1/player?key=AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "User-Agent":
              client.clientName === "ANDROID"
                ? "com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip"
                : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
          },
          body: JSON.stringify({
            videoId,
            context: { client: { ...client, hl: "id", gl: "ID" } },
          }),
        },
      );
      if (!res.ok) continue;
      const j = await res.json();
      const tracks: CaptionTrack[] =
        j?.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
      const description: string = j?.videoDetails?.shortDescription ?? "";
      const title: string = j?.videoDetails?.title ?? "";
      const author: string = j?.videoDetails?.author ?? "";
      if (tracks.length > 0 || description || title) {
        return { tracks, description, title, author };
      }
    } catch (_) { /* coba client berikutnya */ }
  }
  return { tracks: [], description: "", title: "", author: "" };
}

function parseTimedText(body: string): string {
  // format json3
  if (body.trim().startsWith("{")) {
    try {
      const j = JSON.parse(body);
      const parts: string[] = [];
      for (const ev of j.events ?? []) {
        for (const seg of ev.segs ?? []) if (seg.utf8) parts.push(seg.utf8);
      }
      return parts.join("").replace(/\s+/g, " ").trim();
    } catch (_) { /* fallthrough */ }
  }
  const texts = [...body.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)].map((m) =>
    decodeEntities(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(),
  );
  return texts.join(" ").trim();
}

async function fetchTranscript(html: string, apiTracks: CaptionTrack[]): Promise<string> {
  const htmlTracks = [
    ...html.matchAll(/"baseUrl":"(https:\/\/www\.youtube\.com\/api\/timedtext[^"]+)"/g),
  ].map((m) => decodeEntities(m[1].replace(/\\u0026/g, "&").replace(/\\\//g, "/")));

  const all = [...apiTracks.map((t) => t.baseUrl).filter(Boolean), ...htmlTracks];
  if (all.length === 0) return "";

  const ordered = [...all].sort((a, b) => Number(/lang=id/.test(b)) - Number(/lang=id/.test(a)));
  const candidates: string[] = [];
  for (const t of ordered) {
    candidates.push(`${t}${t.includes("fmt=") ? "" : "&fmt=json3"}`, t);
  }

  for (const url of candidates) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
        },
      });
      if (!res.ok) continue;
      const joined = parseTimedText(await res.text());
      if (joined.length > 100) return joined;
    } catch (_) { /* coba track berikutnya */ }
  }
  return "";
}

function extractMeta(html: string) {
  const title = html.match(/<meta name="title" content="([^"]*)"/)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  return { title: decodeEntities(title), description: decodeEntities(description) };
}


Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { url } = await req.json();
    const videoId = extractVideoId(String(url ?? ""));
    if (!videoId) {
      return new Response(JSON.stringify({ error: "URL YouTube tidak valid" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY belum diset" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const html = await fetchWatchPage(videoId);
    const meta = extractMeta(html);
    const player = await fetchPlayerData(videoId);
    const transcript = await fetchTranscript(html, player.tracks);
    const description = player.description || meta.description || "";

    let oembedTitle = player.title || meta.title;
    let channel = player.author || "";
    try {
      const oe = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(
          `https://www.youtube.com/watch?v=${videoId}`,
        )}&format=json`,
      );
      if (oe.ok) {
        const j = await oe.json();
        oembedTitle = j.title || oembedTitle;
        channel = j.author_name || channel;
      }
    } catch (_) { /* opsional */ }

    if (!transcript && !description && !oembedTitle) {
      return new Response(
        JSON.stringify({
          error:
            "Video tidak bisa dibaca (mungkin privat/dibatasi usia). Coba video lain atau tulis artikel manual.",
        }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const source = transcript
      ? `TRANSKRIP VIDEO:\n${transcript.slice(0, 40000)}`
      : description
      ? `DESKRIPSI VIDEO:\n${description}`
      : `CATATAN: transkrip dan deskripsi video tidak tersedia. Tulis artikel pengantar singkat berbasis judul dan kanal saja, tanpa mengarang detail isi video, dan ajak pembaca menonton videonya.`;

    const prompt = `Kamu adalah jurnalis Ruang Literasi Kaliurang. Tulis ARTIKEL BERITA/FEATURE berbahasa Indonesia berdasarkan isi video berikut.

JUDUL VIDEO: ${oembedTitle}
KANAL: ${channel}

${source}


Aturan:
- Tulis artikel utuh 500-900 kata, gaya jurnalistik yang enak dibaca, bukan transkrip mentah.
- Struktur: paragraf pembuka, beberapa subjudul (<h2>), paragraf isi, penutup/kesimpulan.
- Boleh mengutip pernyataan penting dalam bentuk kutipan.
- Jangan mengarang fakta di luar isi video.
- Balas HANYA JSON valid tanpa markdown fence, format:
{"title": "...", "excerpt": "ringkasan 1-2 kalimat", "content": "<p>...</p><h2>...</h2><p>...</p>"}`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-3.7-flash",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const text = await aiRes.text();
      console.error("AI gateway error", aiRes.status, text);
      const message =
        aiRes.status === 429
          ? "Terlalu banyak permintaan AI, coba lagi sebentar lagi."
          : aiRes.status === 402
          ? "Kredit AI habis. Tambahkan kredit di workspace Lovable."
          : "Gagal menghasilkan artikel dari AI.";
      return new Response(JSON.stringify({ error: message }), {
        status: aiRes.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiJson = await aiRes.json();
    const raw: string = aiJson.choices?.[0]?.message?.content ?? "";
    let parsed: { title?: string; excerpt?: string; content?: string } = {};
    try {
      parsed = JSON.parse(raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim());
    } catch (_) {
      parsed = { content: `<p>${raw}</p>` };
    }

    const embed = `<p><iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" title="${
      parsed.title || oembedTitle
    }" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></p>`;

    return new Response(
      JSON.stringify({
        videoId,
        title: parsed.title || oembedTitle || `Video ${videoId}`,
        excerpt: parsed.excerpt || "",
        content: `${embed}\n${parsed.content || ""}`,
        author: channel || "Ruang Literasi Kaliurang",
        featured_image: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
        used_transcript: Boolean(transcript),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error(error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
