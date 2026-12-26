"use client";

import { useMemo, useState } from "react";
import { parseGuideCsv, serializeGuideCsv } from "@/lib/guide-table";

type GuideTableBuilderProps = { name: string; defaultValue?: unknown };
type Row = Record<string, string>;

function parse(value: unknown): { columns: string[]; rows: Row[] } {
  if (!Array.isArray(value) || !value.length) return { columns: ["ویسکوزیته", "خودروی مناسب", "توضیحات"], rows: [] };
  const rows = value.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === "object").map((row) => Object.fromEntries(Object.entries(row).map(([key, cell]) => [key, String(cell ?? "")])));
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return { columns: columns.length ? columns : ["عنوان"], rows };
}

export function GuideTableBuilder({ name, defaultValue }: GuideTableBuilderProps) {
  const initial = useMemo(() => parse(defaultValue), [defaultValue]);
  const [columns, setColumns] = useState(initial.columns);
  const [rows, setRows] = useState<Row[]>(initial.rows);
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const serialized = JSON.stringify(rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column] ?? ""]))));
  const updateCell = (rowIndex: number, column: string, value: string) => setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, [column]: value } : row));
  const addColumn = () => { const column = `ستون ${columns.length + 1}`; setColumns((current) => [...current, column]); };
  const removeColumn = (column: string) => { if (columns.length <= 1) return; setColumns((current) => current.filter((item) => item !== column)); setRows((current) => current.map((row) => { const next = { ...row }; delete next[column]; return next; })); };
  const moveRow = (from: number, to: number) => setRows((current) => { const next = [...current]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; });
  const moveColumn = (from: number, to: number) => { const next = [...columns]; const [item] = next.splice(from, 1); next.splice(to, 0, item); setColumns(next); };
  return <div className="space-y-2"><input type="hidden" name={name} value={serialized} readOnly /><div className="flex flex-wrap gap-2"><button className="btn-secondary !min-h-9 px-3 text-xs" type="button" onClick={() => setRows((current) => [...current, Object.fromEntries(columns.map((column) => [column, ""]))])}>افزودن ردیف</button><button className="btn-secondary !min-h-9 px-3 text-xs" type="button" onClick={addColumn}>افزودن ستون</button><label className="btn-secondary !min-h-9 cursor-pointer px-3 text-xs">ورود CSV<input type="file" accept=".csv,text/csv" className="hidden" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; const parsed = parseGuideCsv(await file.text()); setCsvErrors(parsed.errors); if (parsed.columns.length) { setColumns(parsed.columns); setRows(parsed.rows as Row[]); } }} /></label><button className="btn-secondary !min-h-9 px-3 text-xs" type="button" onClick={() => { const blob = new Blob([serializeGuideCsv(columns, rows)], { type: "text/csv;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "guide-table.csv"; anchor.click(); URL.revokeObjectURL(url); }}>خروجی CSV</button></div>{csvErrors.map((error) => <p key={error} className="rounded-lg bg-red-50 p-2 text-xs text-red-700">{error}</p>)}<div className="overflow-x-auto rounded-xl border"><table className="min-w-[620px] w-full text-xs"><thead><tr>{columns.map((column, index) => <th draggable className="border-b bg-slate-50 p-2 text-right" key={column} onDragStart={(event) => event.dataTransfer.setData("column", String(index))} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveColumn(Number(event.dataTransfer.getData("column")), index)}><div className="flex items-center gap-1"><input className="input-zen !min-h-8 flex-1 text-xs" value={column} onChange={(event) => { const next = event.target.value; setColumns((current) => current.map((item) => item === column ? next : item)); setRows((current) => current.map((row) => { const nextRow = { ...row, [next]: row[column] ?? "" }; delete nextRow[column]; return nextRow; })); }} /><button type="button" className="text-red-600" onClick={() => removeColumn(column)}>×</button></div></th>)}<th className="border-b bg-slate-50 p-2">عملیات</th></tr></thead><tbody>{rows.map((row, rowIndex) => <tr draggable key={rowIndex} onDragStart={(event) => event.dataTransfer.setData("row", String(rowIndex))} onDragOver={(event) => event.preventDefault()} onDrop={(event) => moveRow(Number(event.dataTransfer.getData("row")), rowIndex)}>{columns.map((column) => <td className="border-b p-2" key={`${rowIndex}-${column}`}><input className="input-zen !min-h-9 text-xs" value={row[column] ?? ""} onChange={(event) => updateCell(rowIndex, column, event.target.value)} /></td>)}<td className="border-b p-2"><div className="flex gap-2"><button type="button" className="text-primary-accent-strong" onClick={() => setRows((current) => [...current.slice(0, rowIndex + 1), { ...row }, ...current.slice(rowIndex + 1)])}>کپی</button><button type="button" className="text-red-600" onClick={() => setRows((current) => current.filter((_, index) => index !== rowIndex))}>حذف</button></div></td></tr>)}</tbody></table></div></div>;
}
