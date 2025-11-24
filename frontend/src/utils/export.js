import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const exportToCSV = (data, filename = 'inventory') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
};

export const exportToExcel = (data, filename = 'inventory') => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');

  // Set column widths
  const maxWidth = 20;
  const columnWidths = Object.keys(data[0] || {}).map(() => ({ wch: maxWidth }));
  worksheet['!cols'] = columnWidths;

  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
};

export const exportToPDF = (data, filename = 'inventory') => {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Inventory Report', 14, 20);

  doc.setFontSize(11);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  const tableColumn = ['ID', 'Name', 'SKU', 'Quantity', 'Price', 'Category', 'Supplier'];
  const tableRows = data.map(item => [
    item.id,
    item.name,
    item.sku,
    item.quantity,
    `$${parseFloat(item.price).toFixed(2)}`,
    item.category || 'N/A',
    item.supplier || 'N/A',
  ]);

  doc.autoTable({
    head: [tableColumn],
    body: tableRows,
    startY: 40,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [25, 118, 210] },
  });

  doc.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
};

export const prepareExportData = (items) => {
  return items.map(item => ({
    ID: item.id,
    Name: item.name,
    Description: item.description || '',
    SKU: item.sku,
    Quantity: item.quantity,
    Price: parseFloat(item.price).toFixed(2),
    Category: item.category || '',
    Supplier: item.supplier || '',
    'Reorder Level': item.reorderLevel || '',
    'Created At': new Date(item.createdAt).toLocaleString(),
    'Updated At': new Date(item.updatedAt).toLocaleString(),
  }));
};
