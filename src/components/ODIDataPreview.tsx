import React, { useEffect, useState } from 'react';
import { CSVRow, fetchAndParseCSV } from '../lib/csv';

export default function ODIDataPreview() {
  const [rows, setRows] = useState<CSVRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchAndParseCSV()
      .then((r) => {
        if (!mounted) return;
        setRows(r.slice(0, 10));
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || String(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div>Loading dataset…</div>;
  if (error)
    return (
      <div>
        Error loading dataset: {error}
        <div style={{ marginTop: 8 }}>
          Make sure you copied <code>ODI_Match_Data.csv</code> into <code>/public/data</code> and restarted the dev server.
        </div>
      </div>
    );
  if (!rows) return <div>No dataset loaded.</div>;

  const columns = Object.keys(rows[0] ?? {});

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} style={{ border: '1px solid #ddd', padding: 6, textAlign: 'left' }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c} style={{ border: '1px solid #eee', padding: 6 }}>{r[c]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
