/**
 * Utility function to export JSON data to CSV and trigger browser download
 */
export function exportToCSV(data: Record<string, any>[], filename: string) {
  if (!data || !data.length) {
    alert("Tidak ada data untuk diekspor");
    return;
  }

  // Get headers from first object keys
  const headers = Object.keys(data[0]);

  // Construct CSV rows
  const csvRows = [
    // Header row
    headers.map((header) => `"${header.replace(/"/g, '""')}"`).join(","),
    // Data rows
    ...data.map((row) =>
      headers
        .map((header) => {
          let value = row[header];
          if (value === null || value === undefined) {
            value = "";
          } else if (typeof value === "object") {
            value = JSON.stringify(value);
          } else {
            value = String(value);
          }
          return `"${value.replace(/"/g, '""')}"`;
        })
        .join(",")
    ),
  ];

  const csvString = "\uFEFF" + csvRows.join("\r\n"); // UTF-8 BOM for Excel compatibility
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
