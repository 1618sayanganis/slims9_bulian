import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MemberImport {
  member_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  birth_date: string | null;
  joined_at: string;
  expires_at: string;
}

function parseCSVLine(line: string): string[] {
  // Remove leading and trailing quotes
  let cleanLine = line.trim();
  if (cleanLine.startsWith('"') && cleanLine.endsWith('"')) {
    cleanLine = cleanLine.slice(1, -1);
  }
  
  // Split by ,""
  const parts = cleanLine.split(/,""/).map(part => {
    // Remove surrounding double quotes
    return part.replace(/^""|""$/g, '').replace(/""/g, '"');
  });
  
  return parts;
}

function parseDate(dateStr: string): string | null {
  if (!dateStr || dateStr.trim() === '') return null;
  
  // Check for invalid dates like "0003-04-24"
  const year = parseInt(dateStr.substring(0, 4));
  if (year < 1900) return null;
  
  return dateStr;
}

function cleanEmail(email: string): string {
  // Remove leading dots and clean up email
  return email.replace(/^\./, '').trim();
}

Deno.serve(async (req) => {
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
        JSON.stringify({ error: "CSV data is required" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const lines = csvData.split("\n").filter((line: string) => line.trim());
    
    // Skip header line
    const dataLines = lines.slice(1);
    
    const members: MemberImport[] = [];
    const errors: string[] = [];
    const skipped: string[] = [];

    for (let i = 0; i < dataLines.length; i++) {
      try {
        const line = dataLines[i];
        const parts = parseCSVLine(line);
        
        // Parse fields based on CSV structure:
        // member_id, member_name, gender, member_type_name, member_email, member_address, 
        // postal_code, inst_name, is_new, member_image, pin, member_phone, member_fax, 
        // member_since_date, register_date, expire_date, birth_date, member_notes
        
        const memberId = parts[0]?.trim();
        const fullName = parts[1]?.trim();
        const email = cleanEmail(parts[4] || '');
        const address = parts[5]?.trim() || null;
        const phone = parts[11]?.trim() || null;
        const registerDate = parts[14]?.trim();
        const expireDate = parts[15]?.trim();
        const birthDateStr = parts[16]?.trim();
        
        if (!memberId || !fullName) {
          skipped.push(`Line ${i + 2}: Missing member_id or name`);
          continue;
        }

        // Generate a placeholder email if empty
        const finalEmail = email || `${memberId.toLowerCase()}@placeholder.local`;
        
        const birthDate = parseDate(birthDateStr);
        
        members.push({
          member_id: memberId,
          full_name: fullName,
          email: finalEmail,
          phone: phone && phone !== '-' ? phone : null,
          address: address || null,
          birth_date: birthDate,
          joined_at: registerDate || new Date().toISOString().split('T')[0],
          expires_at: expireDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
      } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : String(e);
        errors.push(`Line ${i + 2}: ${errorMessage}`);
      }
    }

    // Insert in batches of 100
    const batchSize = 100;
    let inserted = 0;
    let failed = 0;
    const insertErrors: string[] = [];

    for (let i = 0; i < members.length; i += batchSize) {
      const batch = members.slice(i, i + batchSize);
      
      const { data, error } = await supabase
        .from("members")
        .upsert(
          batch.map(m => ({
            member_id: m.member_id,
            full_name: m.full_name,
            email: m.email,
            phone: m.phone,
            address: m.address,
            birth_date: m.birth_date,
            joined_at: m.joined_at,
            expires_at: m.expires_at,
            status: 'active',
          })),
          { onConflict: 'member_id', ignoreDuplicates: false }
        );

      if (error) {
        failed += batch.length;
        insertErrors.push(`Batch ${Math.floor(i / batchSize) + 1}: ${error.message}`);
      } else {
        inserted += batch.length;
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        stats: {
          total: dataLines.length,
          parsed: members.length,
          inserted,
          failed,
          skipped: skipped.length,
        },
        parseErrors: errors.slice(0, 10),
        insertErrors: insertErrors.slice(0, 10),
        skippedItems: skipped.slice(0, 10),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Import error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
