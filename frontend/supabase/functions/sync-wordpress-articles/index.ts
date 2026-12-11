import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WordPressPost {
  id: number;
  slug: string;
  title: { rendered: string };
  excerpt: { rendered: string };
  content: { rendered: string };
  date: string;
  _embedded?: {
    "wp:featuredmedia"?: Array<{ source_url: string }>;
    "wp:term"?: Array<Array<{ name: string }>>;
    author?: Array<{ name: string }>;
  };
}


const BUCKET = "images";

function extFromUrl(url: string): string {
  const m = url.split("?")[0].match(/\.([a-zA-Z0-9]{2,5})$/);
  return m ? m[1].toLowerCase() : "jpg";
}

async function mirrorImage(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  url: string,
  wpId: number,
  index: number,
): Promise<string> {
  try {
    if (!/^https?:\/\//i.test(url)) return url;
    const publicBase = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/${BUCKET}/`;
    if (url.startsWith(publicBase)) return url;

    const path = `articles/${wpId}-${index}.${extFromUrl(url)}`;
    const publicUrl = `${publicBase}${path}`;

    // Skip re-download if already mirrored
    const { data: existing } = await supabase.storage
      .from(BUCKET)
      .list("articles", { search: `${wpId}-${index}.` });
    if (existing && existing.length > 0) return publicUrl;

    // WordPress resized variants (e.g. -1024x1024) are sometimes missing;
    // fall back to the original file name.
    const candidates = [url];
    const original = url.replace(/-\d{2,4}x\d{2,4}(\.[a-zA-Z0-9]{2,5})$/, "$1");
    if (original !== url) candidates.push(original);

    let bytes: Uint8Array | null = null;
    let contentType = "image/jpeg";
    for (let attempt = 0; attempt < candidates.length * 2; attempt++) {
      const candidate = candidates[attempt % candidates.length];
      try {
        const res = await fetch(candidate);
        if (!res.ok) continue;
        bytes = new Uint8Array(await res.arrayBuffer());
        contentType = res.headers.get("content-type") || "image/jpeg";
        break;
      } catch (e) {
        console.error(`Download attempt ${attempt + 1} failed for ${candidate}`, e);
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
    if (!bytes || bytes.length === 0) return url;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType, upsert: true });
    if (error) {
      console.error("Upload failed", path, error.message);
      return url;
    }
    return publicUrl;
  } catch (e) {
    console.error("Mirror failed for", url, e);
    return url;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting WordPress article sync...");

    // Fetch articles from WordPress admin subdomain
    const wpResponse = await fetch(
      "https://admin.ruangliterasikaliurang.id/wp-json/wp/v2/posts?per_page=50&_embed"
    );

    if (!wpResponse.ok) {
      throw new Error(`WordPress API error: ${wpResponse.status}`);
    }

    const posts: WordPressPost[] = await wpResponse.json();
    console.log(`Fetched ${posts.length} posts from WordPress`);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Transform and upsert articles (mirroring images into storage)
    const articles = [];
    for (const post of posts) {
      // Get featured image
      let featuredImage = post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

      // Get category
      const categories = post._embedded?.["wp:term"]?.[0];
      const category = categories?.[0]?.name || "Ruang Literasi";

      // Get author
      const author = post._embedded?.author?.[0]?.name || "Admin";

      // Strip HTML tags from excerpt
      const excerpt = post.excerpt.rendered
        .replace(/<[^>]*>/g, "")
        .replace(/\[&hellip;\]/g, "...")
        .trim();

      let content = post.content.rendered;

      // Mirror featured image
      if (featuredImage) {
        featuredImage = await mirrorImage(supabase, featuredImage, post.id, 0);
      }

      // Mirror inline images inside content
      const srcs = Array.from(
        new Set(
          [...content.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]),
        ),
      );
      let i = 1;
      for (const src of srcs) {
        const mirrored = await mirrorImage(supabase, src, post.id, i++);
        if (mirrored !== src) {
          content = content.split(src).join(mirrored);
        }
      }
      // Drop srcset/sizes so browsers don't fall back to the origin site
      content = content
        .replace(/\ssrcset=["'][^"']*["']/gi, "")
        .replace(/\ssizes=["'][^"']*["']/gi, "");

      // Remove images that could not be mirrored (already dead on the source site)
      content = content.replace(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi, (tag, src) =>
        String(src).includes("/storage/v1/object/public/") ? tag : "",
      );

      articles.push({
        wp_id: post.id,
        title: post.title.rendered.replace(/&#8211;/g, "-").replace(/&#8217;/g, "'"),
        slug: post.slug,
        excerpt,
        content,
        featured_image: featuredImage,
        category,
        author,
        published_at: post.date,
      });
    }

    // Upsert articles (update if exists, insert if not)
    const { data, error } = await supabase
      .from("articles")
      .upsert(articles, { onConflict: "wp_id" })
      .select();

    if (error) {
      console.error("Supabase error:", error);
      throw error;
    }

    console.log(`Successfully synced ${data?.length || 0} articles`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Synced ${data?.length || 0} articles`,
        count: data?.length || 0
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200 
      }
    );
  } catch (error) {
    console.error("Sync error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500 
      }
    );
  }
});
