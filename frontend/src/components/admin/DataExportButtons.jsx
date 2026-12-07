// Boutons « Excel » et « PDF » pour les listes d'administration.
import { useState } from 'react';
import { exportToExcel, exportToPdf } from '../../utils/export.js';

export default function DataExportButtons({ filename, title, columns, getRows, onError }) {
  const [busy, setBusy] = useState(null);

  const handleExport = async (type) => {
    if (busy) return;
    setBusy(type);

    try {
      const rows = await getRows();

      if (!rows.length) {
        onError?.('Aucune donnée à exporter.');
        return;
      }

      const date = new Date().toLocaleDateString('fr-FR');

      if (type === 'excel') {
        await exportToExcel({ filename, sheetName: title, columns, rows });
      } else {
        await exportToPdf({
          filename,
          title,
          subtitle: `${rows.length} enregistrement(s) — export du ${date}`,
          columns,
          rows,
        });
      }
    } catch (error) {
      onError?.(error.message || "L'export a échoué.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="admin-export-group">
      <button
        type="button"
        className="btn btn-export btn-export-excel"
        onClick={() => handleExport('excel')}
        disabled={Boolean(busy)}
        title="Télécharger la liste au format Excel"
      >
        <i
          className={`bi ${busy === 'excel' ? 'bi-arrow-repeat spin' : 'bi-file-earmark-excel'}`}
          aria-hidden="true"
        />
        Excel
      </button>
      <button
        type="button"
        className="btn btn-export btn-export-pdf"
        onClick={() => handleExport('pdf')}
        disabled={Boolean(busy)}
        title="Télécharger la liste au format PDF"
      >
        <i
          className={`bi ${busy === 'pdf' ? 'bi-arrow-repeat spin' : 'bi-file-earmark-pdf'}`}
          aria-hidden="true"
        />
        PDF
      </button>
    </div>
  );
}
