export type GuideCell = string | { value: string; href?: string; kind?: "product" | "vehicle" | "url" };
export type GuideRow = Record<string, GuideCell>;
export function parseGuideCsv(csv: string) {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) return { columns: [], rows: [], errors: ["CSV خالی است."] };
  const split = (line: string) => line.split(/,(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)/).map((cell) => cell.trim().replace(/^\"|\"$/g, ""));
  const columns = split(lines[0]); const rows: GuideRow[] = []; const errors: string[] = [];
  lines.slice(1).forEach((line, index) => { const values = split(line); if (values.length !== columns.length) { errors.push(`ردیف ${index + 2}: تعداد ستون‌ها نادرست است.`); return; } rows.push(Object.fromEntries(columns.map((column, i) => [column || `ستون ${i + 1}`, values[i] ?? ""]))); });
  return { columns, rows, errors };
}
export function serializeGuideCsv(columns: string[], rows: GuideRow[]) { return `\uFEFF${[columns, ...rows.map((row) => columns.map((column) => String(typeof row[column] === "object" ? (row[column] as { value: string }).value : row[column] ?? "")))].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n")}`; }
