// Exports de listes d'administration en Excel (.xlsx) et PDF.
// Les colonnes sont decrites comme { header, value: (row) => ... }.
//
// `xlsx`, `jspdf` et `jspdf-autotable` pèsent plusieurs centaines de kilo-octets.
// Ils ne servent qu'a l'administration et a l'action d'export : ils sont donc
// charges a la demande (import dynamique) pour ne pas alourdir le premier
// chargement du site public.
const NAVY = [8, 36, 132];

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function cellText(column, row) {
  const value = typeof column.value === 'function' ? column.value(row) : row[column.key];
  if (value === null || value === undefined) return '';
  return String(value).replace(/\s+/g, ' ').trim();
}

/** Genere un fichier Excel a partir des colonnes et des lignes fournies. */
export async function exportToExcel({ filename, sheetName = 'Donnees', columns, rows }) {
  const XLSX = await import('xlsx');
  const entetes = columns.map((column) => column.header);
  const donnees = rows.map((row) => columns.map((column) => cellText(column, row)));

  const feuille = XLSX.utils.aoa_to_sheet([entetes, ...donnees]);
  feuille['!cols'] = entetes.map((entete, index) => {
    const maxCell = donnees.reduce(
      (max, ligne) => Math.max(max, String(ligne[index] || '').length),
      entete.length
    );
    return { wch: Math.min(48, Math.max(12, maxCell + 3)) };
  });
  feuille['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: entetes.length - 1, r: donnees.length } }) };

  const classeur = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(classeur, feuille, sheetName.slice(0, 31));
  const buffer = XLSX.write(classeur, { bookType: 'xlsx', type: 'array' });

  downloadBlob(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    `${filename}.xlsx`
  );
}

/** Genere un PDF paysage avec en-tete MHDP, tableau et pied de page numerote. */
export async function exportToPdf({ filename, title, subtitle, columns, rows }) {
  const { jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');
  const paysage = columns.length > 5;
  const doc = new jsPDF({ orientation: paysage ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' });
  const largeur = doc.internal.pageSize.getWidth();

  doc.setFillColor(...NAVY);
  doc.rect(0, 0, largeur, 62, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 32, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(214, 224, 255);
  doc.text(subtitle || 'Mission for Human Dignity and Protection', 32, 47);

  autoTable(doc, {
    startY: 80,
    head: [columns.map((column) => column.header)],
    body: rows.map((row) => columns.map((column) => cellText(column, row))),
    styles: { fontSize: 8, cellPadding: 5, overflow: 'linebreak', textColor: [38, 39, 51] },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
    alternateRowStyles: { fillColor: [244, 247, 252] },
    margin: { left: 32, right: 32 },
  });

  const pages = doc.internal.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(120, 128, 140);
    doc.text(`MHDP — page ${page}/${pages}`, 32, doc.internal.pageSize.getHeight() - 16);
  }

  doc.save(`${filename}.pdf`);
}

/** Charge toutes les pages d'une liste (l'API plafonne a 50 par page). */
export async function fetchAllRows(loader, params = {}) {
  const limit = 50;
  let page = 1;
  let totalPages = 1;
  let rows = [];

  do {
    const result = await loader({ ...params, page, limit });
    rows = rows.concat(result.data || []);
    totalPages = result.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);

  return rows;
}
