import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SLIMS_API_BASE = "https://perpus.ruangliterasikaliurang.id/api/biblio/all";

// Dewey Decimal Classification mapping
const deweyCategories: Record<string, string> = {
  "000": "Ilmu Komputer & Informasi",
  "100": "Filsafat & Psikologi",
  "200": "Agama",
  "300": "Ilmu Sosial",
  "400": "Bahasa",
  "500": "Sains & Matematika",
  "600": "Teknologi",
  "700": "Seni & Rekreasi",
  "800": "Sastra",
  "900": "Sejarah & Geografi",
};

function getCategoryFromCallNumber(callNumber: string): string {
  if (!callNumber) return "Umum";
  const match = callNumber.match(/^(\d{3})/);
  if (match) {
    const mainClass = match[1].charAt(0) + "00";
    return deweyCategories[mainClass] || "Umum";
  }
  return "Umum";
}

interface SlimsBook {
  biblio_id: number;
  title: string;
  isbn_issn?: string;
  publish_year?: string;
  image?: string;
  authors?: { author_id: number; author_name: string }[];
  gmd?: { gmd_id: number; gmd_name: string };
  publisher?: { publisher_id: number; publisher_name: string };
  language?: { language_id: string; language_name: string };
  availability?: { total_items: number; available: number; on_loan: number };
  call_number?: string;
}

interface SlimsResponse {
  data: SlimsBook[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    total_pages: number;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Starting SLiMS book sync...");

    const stats = {
      totalFetched: 0,
      inserted: 0,
      updated: 0,
      failed: 0,
      errors: [] as string[],
    };

    let currentPage = 1;
    let totalPages = 1;
    const perPage = 100;

    // Fetch all pages from SLiMS API
    while (currentPage <= totalPages) {
      const url = `${SLIMS_API_BASE}?page=${currentPage}&per_page=${perPage}&orderby=last_update&order=desc`;
      console.log(`Fetching page ${currentPage}/${totalPages}: ${url}`);

      let response: Response;
      try {
        response = await fetch(url, {
          headers: { "Accept": "application/json" },
        });
      } catch (fetchError) {
        const msg = `Gagal mengambil data dari SLiMS halaman ${currentPage}: ${fetchError}`;
        console.error(msg);
        stats.errors.push(msg);
        break;
      }

      if (!response.ok) {
        const msg = `SLiMS API error halaman ${currentPage}: ${response.status} ${response.statusText}`;
        console.error(msg);
        stats.errors.push(msg);
        break;
      }

      let apiData: SlimsResponse;
      try {
        apiData = await response.json();
      } catch (parseError) {
        const msg = `Gagal parse response JSON halaman ${currentPage}`;
        console.error(msg);
        stats.errors.push(msg);
        break;
      }

      if (!apiData.data || !Array.isArray(apiData.data)) {
        const msg = `Format response tidak valid pada halaman ${currentPage}`;
        console.error(msg);
        stats.errors.push(msg);
        break;
      }

      totalPages = apiData.pagination?.total_pages || 1;
      stats.totalFetched += apiData.data.length;

      // Transform SLiMS books to our format
      const booksToUpsert = apiData.data
        .filter((book) => book.title)
        .map((book) => {
          const authorName = book.authors?.map((a) => a.author_name).join(", ") || "Unknown";
          const isbn = book.isbn_issn?.trim() || `slims-${book.biblio_id}`;
          const yearStr = book.publish_year?.trim();
          const yearPublished = yearStr ? parseInt(yearStr, 10) : null;
          const category = book.call_number
            ? getCategoryFromCallNumber(book.call_number)
            : "Umum";
          const publisher = book.publisher?.publisher_name || null;
          const coverUrl = book.image || null;
          const stock = book.availability?.total_items ?? 1;

          return {
            isbn,
            title: book.title.trim(),
            author: authorName,
            category,
            publisher,
            year_published: yearPublished && !isNaN(yearPublished) ? yearPublished : null,
            cover_url: coverUrl,
            stock,
          };
        });

      // Batch upsert (50 at a time)
      const batchSize = 50;
      for (let i = 0; i < booksToUpsert.length; i += batchSize) {
        const batch = booksToUpsert.slice(i, i + batchSize);

        const { data, error } = await supabase
          .from("books")
          .upsert(batch, {
            onConflict: "isbn",
            ignoreDuplicates: false,
          })
          .select();

        if (error) {
          console.error(`Batch upsert error:`, error);
          stats.errors.push(`Batch error: ${error.message}`);
          stats.failed += batch.length;
        } else {
          stats.inserted += data?.length || batch.length;
        }
      }

      console.log(`Page ${currentPage}/${totalPages} processed: ${apiData.data.length} books`);
      currentPage++;
    }

    console.log("Sync completed:", stats);

    return new Response(
      JSON.stringify({
        success: stats.totalFetched > 0 && stats.errors.length === 0,
        stats,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Sync error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
