export async function downloadCSV(rows, filename = "data.csv") {
  if (!rows.length) return;

  const headers = Object.keys(rows[0]);
  // Quote every value and double any embedded quotes
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [
    headers.map(escape).join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\r\n");

  // The BOM (\uFEFF) helps Excel read accented names correctly
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
