"use client";

import { useMemo, useState } from "react";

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
  const serialized = JSON.stringify(rows.map((row) => Object.fromEntries(columns.map((column) => [column, row[column] ?? ""]))));
  const updateCell = (rowIndex: number, column: string, value: string) => setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, [column]: value } : row));
  const addColumn = () => { const column = `ستون ${columns.length + 1}`; setColumns((current) => [...current, column]); };
  const removeColumn = (column: string) => { if (columns.length <= 1) return; setColumns((current) => current.filter((item) => item !== column)); setRows((current) => current.map((row) => { const next = { ...row }; delete next[column]; return next; })); };
  return <div className="space-y-2"><input type="hidden" name={name} value={serialized} readOnly /><div className="flex flex-wrap gap-2"><button className="btn-secondary !min-h-9 px-3 text-xs" type="button" onClick={() => setRows((current) => [...current, Object.fromEntries(columns.map((column) => [column, ""]))])}>افزودن ردیف</button><button className="btn-secondary !min-h-9 px-3 text-xs" type="button" onClick={addColumn}>افزودن ستون</button></div><div className="overflow-x-auto rounded-xl border"><table className="min-w-[620px] w-full text-xs"><thead><tr>{columns.map((column) => <th className="border-b bg-slate-50 p-2 text-right" key={column}><div className="flex items-center gap-1"><input className="input-zen !min-h-8 flex-1 text-xs" value={column} onChange={(event) => { const next = event.target.value; setColumns((current) => current.map((item) => item === column ? next : item)); setRows((current) => current.map((row) => { const nextRow = { ...row, [next]: row[column] ?? "" }; delete nextRow[column]; return nextRow; })); }} /><button type="button" className="text-red-600" onClick={() => removeColumn(column)}>×</button></div></th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{columns.map((column) => <td className="border-b p-2" key={`${rowIndex}-${column}`}><input className="input-zen !min-h-9 text-xs" value={row[column] ?? ""} onChange={(event) => updateCell(rowIndex, column, event.target.value)} /></td>)}<td className="border-b p-2"><button type="button" className="text-red-600" onClick={() => setRows((current) => current.filter((_, index) => index !== rowIndex))}>حذف</button></td></tr>)}</tbody></table></div></div>;
}
