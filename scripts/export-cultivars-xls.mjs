import { writeFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Set the Supabase URL and publishable key in .env.local.');

const supabase = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await supabase.from('cultivars').select('*').order('name');
if (error) throw error;

const headers = [
  'id', 'name', 'origin', 'season_en', 'season_fi', 'hardiness',
  'description_en', 'description_fi', 'history_en', 'history_fi',
  'rating', 'is_standard', 'image_url', 'created_at', 'updated_at',
];
const rows = data.map((record) => [
  record.id, record.name, record.origin,
  record.season?.en, record.season?.fi, record.hardiness,
  record.description?.en, record.description?.fi,
  record.history?.en, record.history?.fi,
  record.rating, record.is_standard, record.image_url,
  record.created_at, record.updated_at,
]);

const xmlEscape = (value) => String(value ?? '')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const cell = (value, header = false) => {
  const type = typeof value === 'number' ? 'Number' : 'String';
  const style = header ? ' ss:StyleID="Header"' : '';
  return `<Cell${style}><Data ss:Type="${type}">${xmlEscape(value)}</Data></Cell>`;
};
const sheetRows = [headers, ...rows].map((row, rowIndex) =>
  `<Row>${row.map((value) => cell(value, rowIndex === 0)).join('')}</Row>`
).join('');

const workbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles><Style ss:ID="Header"><Font ss:Bold="1"/><Interior ss:Color="#D9EAD3" ss:Pattern="Solid"/></Style></Styles>
  <Worksheet ss:Name="Cultivars"><Table>${sheetRows}</Table></Worksheet>
</Workbook>`;

const output = new URL('../cultivars.xls', import.meta.url);
await writeFile(output, `\uFEFF${workbook}`, 'utf8');
console.log(`Exported ${data.length} cultivars to ${output.pathname}`);
