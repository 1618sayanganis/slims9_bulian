import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ParsedBook {
  item_code: string;
  call_number: string;
  coll_type_name: string;
  title: string;
  year_published: number | null;
}

interface ImportResult {
  success: boolean;
  stats: {
    total: number;
    parsed: number;
    inserted: number;
    updated: number;
    failed: number;
    skipped: number;
  };
  parseErrors: string[];
  insertErrors: string[];
  skippedItems: string[];
}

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
  
  // Extract first 3 digits from call number (e.g., "330 LEE 1987" -> "330")
  const match = callNumber.match(/^(\d{3})/);
  if (match) {
    const code = match[1];
    const mainClass = code.charAt(0) + "00";
    return deweyCategories[mainClass] || "Umum";
  }
  return "Umum";
}

function extractYearFromCallNumber(callNumber: string): number | null {
  if (!callNumber) return null;
  
  // Look for 4-digit year pattern (1900-2099)
  const yearMatch = callNumber.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    return parseInt(yearMatch[1], 10);
  }
  return null;
}

function extractAuthorFromCallNumber(callNumber: string): string {
  if (!callNumber) return "Unknown";
  
  // Pattern: "330.01 MAN 1983" -> extract "MAN"
  // Split by space and find uppercase letters (author code)
  const parts = callNumber.split(/\s+/);
  for (const part of parts) {
    // Skip numbers and check for author code (2-4 uppercase letters)
    if (/^[A-Z]{2,4}$/i.test(part) && !/^\d/.test(part)) {
      return part.toUpperCase();
    }
  }
  return "Unknown";
}

function parseSLiMSRow(row: string, lineNumber: number): ParsedBook | null {
  try {
    // SLiMS CSV format: "value1,""value2"",""value3"",..."
    // The entire row is wrapped in quotes, and each value is wrapped in ""
    
    let cleanRow = row.trim();
    
    // Remove the outer quotes and trailing semicolon if present
    if (cleanRow.startsWith('"')) {
      cleanRow = cleanRow.slice(1);
    }
    if (cleanRow.endsWith('";')) {
      cleanRow = cleanRow.slice(0, -2);
    } else if (cleanRow.endsWith('"')) {
      cleanRow = cleanRow.slice(0, -1);
    }
    
    // Split by the delimiter pattern: ,"" (comma followed by double quotes)
    // Each field is wrapped in "" except the first one
    const values: string[] = [];
    
    // First value doesn't have leading ""
    const firstCommaIdx = cleanRow.indexOf(',""');
    if (firstCommaIdx === -1) {
      // No proper delimiter found
      return null;
    }
    
    values.push(cleanRow.substring(0, firstCommaIdx));
    
    // Rest of the values are separated by "",""
    const rest = cleanRow.substring(firstCommaIdx + 3); // Skip ,""
    const parts = rest.split('"",""');
    
    for (const part of parts) {
      // Clean up any remaining "" at the end
      let cleanPart = part;
      if (cleanPart.endsWith('""')) {
        cleanPart = cleanPart.slice(0, -2);
      }
      values.push(cleanPart.replace(/""/g, '"'));
    }
    
    // CSV columns (0-indexed):
    // 0: item_code, 1: call_number, 2: coll_type_name, 3: inventory_code, 4: received_date,
    // 5: supplier_name, 6: order_no, 7: location_name, 8: order_date, 9: item_status_name, 
    // 10: site, 11: source, 12: invoice, 13: price, 14: price_currency, 15: invoice_date, 
    // 16: input_date, 17: last_update, 18: title
    
    const item_code = values[0]?.trim() || "";
    const call_number = values[1]?.trim() || "";
    const coll_type_name = values[2]?.trim() || "";
    const title = values[18]?.trim() || "";
    
    console.log(`Row ${lineNumber}: item_code=${item_code}, title=${title}, values_count=${values.length}`);
    
    if (!title || !item_code) {
      console.log(`Row ${lineNumber}: Missing title or item_code`);
      return null;
    }
    
    const year_published = extractYearFromCallNumber(call_number);
    
    return {
      item_code,
      call_number,
      coll_type_name,
      title,
      year_published,
    };
  } catch (error) {
    console.error(`Error parsing row ${lineNumber}:`, error);
    return null;
  }
}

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
      return new Response(
        JSON.stringify({ error: "No CSV data provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Starting book import...");

    const lines = csvData.split("\n").filter((line: string) => line.trim());
    
    const result: ImportResult = {
      success: false,
      stats: {
        total: lines.length - 1, // Exclude header
        parsed: 0,
        inserted: 0,
        updated: 0,
        failed: 0,
        skipped: 0,
      },
      parseErrors: [],
      insertErrors: [],
      skippedItems: [],
    };

    const booksToUpsert: any[] = [];
    const seenItemCodes = new Set<string>();

    // Skip header (line 0)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const parsed = parseSLiMSRow(line, i + 1);
      
      if (!parsed) {
        result.parseErrors.push(`Baris ${i + 1}: Format tidak valid`);
        result.stats.failed++;
        continue;
      }

      // Skip duplicates in the same import
      if (seenItemCodes.has(parsed.item_code)) {
        result.stats.skipped++;
        result.skippedItems.push(`${parsed.item_code}: Duplikat dalam file`);
        continue;
      }
      seenItemCodes.add(parsed.item_code);

      const category = parsed.coll_type_name || getCategoryFromCallNumber(parsed.call_number);
      const author = extractAuthorFromCallNumber(parsed.call_number);

      booksToUpsert.push({
        isbn: parsed.item_code, // Use item_code as ISBN for unique identification
        title: parsed.title,
        author: author,
        category: category,
        year_published: parsed.year_published,
        stock: 1,
      });

      result.stats.parsed++;
    }

    console.log(`Parsed ${booksToUpsert.length} books, upserting...`);

    // Batch upsert (50 at a time)
    const batchSize = 50;
    for (let i = 0; i < booksToUpsert.length; i += batchSize) {
      const batch = booksToUpsert.slice(i, i + batchSize);
      
      const { data, error } = await supabase
        .from("books")
        .upsert(batch, { 
          onConflict: "isbn",
          ignoreDuplicates: false 
        })
        .select();

      if (error) {
        console.error(`Batch ${i / batchSize + 1} error:`, error);
        result.insertErrors.push(`Batch ${Math.floor(i / batchSize) + 1}: ${error.message}`);
        result.stats.failed += batch.length;
      } else {
        result.stats.inserted += data?.length || batch.length;
      }
    }

    result.success = result.stats.inserted > 0;
    console.log("Import completed:", result.stats);

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Import error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
