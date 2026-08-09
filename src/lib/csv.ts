export type CSVRow = Record<string, string>;

export async function fetchAndParseCSV(path = '/data/ODI_Match_Data.csv') {
  // Lazy import to keep initial bundle small. If you haven't installed `papaparse`,
  // the runtime will still try to load it; install with `npm install papaparse`.
  const Papa: any = (await import('papaparse')).default;

  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status} ${res.statusText}`);
  const text = await res.text();

  // Try parsing with autodetect first. If PapaParse returns a delimiter autodetect
  // warning or fails, try common delimiters as fallbacks (comma, semicolon).
  const tryParse = (config: any) => Papa.parse(text, config);

  let parsed: any = tryParse({ header: true, skipEmptyLines: true });

  const hasErrors = (p: any) => Array.isArray(p?.errors) && p.errors.length > 0;

  if (hasErrors(parsed)) {
    // If autodetect failed (common with semicolon-delimited files), try fallbacks.
    const fallbacks = [',', ';'];
    for (const delim of fallbacks) {
      const p = tryParse({ header: true, skipEmptyLines: true, delimiter: delim });
      if (!hasErrors(p)) {
        parsed = p;
        break;
      }
    }
  }

  if (hasErrors(parsed)) {
    // Throw the first error for simplicity, but include a helpful hint about delimiters.
    const e = parsed.errors[0];
    const hint = `Try opening the CSV and verifying its delimiter (comma or semicolon).`;
    throw new Error(`CSV parse error at row ${e?.row ?? 'unknown'}: ${e?.message ?? String(e)}. ${hint}`);
  }

  // parsed.data is typed as any; normalize to string record rows
  return (parsed.data as any[]).map((r) => {
    const out: Record<string, string> = {};
    Object.keys(r).forEach((k) => (out[k] = r[k] ?? ''));
    return out as CSVRow;
  });
}
