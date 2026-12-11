import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { csvData } = await req.json();
    if (!csvData) {
      return new Response(JSON.stringify({ error: "No CSV data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lines = csvData.split("\n").filter((l: string) => l.trim());
    const books: any[] = [];
    const errors: string[] = [];

    // Skip header (line 0)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Parse simple CSV - columns: no, judul buku, penulis, penerbit, kategori, rak, jumlah, ...
      const parts: string[] = [];
      let current = "";
      let inQuotes = false;
      
      for (const char of line) {
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          parts.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      }
      parts.push(current.trim());

      const title = parts[1]?.trim();
      const author = parts[2]?.trim() || "Unknown";
      const publisher = parts[3]?.trim() || null;
      const category = parts[4]?.trim() || "Umum";
      const shelf = parts[5]?.trim() || null;
      const qty = parseInt(parts[6]?.trim() || "1", 10) || 1;

      if (!title) continue;

      books.push({
        title,
        author,
        publisher,
        category: `Anak - ${category}`,
        stock: qty,
        call_number: shelf ? `ANAK-${shelf}` : null,
      });
    }

    console.log(`Parsed ${books.length} children's books`);

    let inserted = 0;
    let failed = 0;
    const batchSize = 50;

    for (let i = 0; i < books.length; i += batchSize) {
      const batch = books.slice(i, i + batchSize);
      const { data, error } = await supabase.from("books").insert(batch).select();
      if (error) {
        console.error(`Batch error:`, error.message);
        errors.push(error.message);
        failed += batch.length;
      } else {
        inserted += data?.length || batch.length;
      }
    }

    return new Response(
      JSON.stringify({ success: true, stats: { total: books.length, inserted, failed, errors } }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
