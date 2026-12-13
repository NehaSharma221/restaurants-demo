import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { Order, Restaurant, RestaurantTable, TableSession } from '../types/restaurant';

export function exportSessionInvoicePdf(
  restaurant: Restaurant,
  session: TableSession,
  orders: Order[],
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const currency = restaurant.currencySymbol === '₹' ? 'INR ' : `${restaurant.currencySymbol} `;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(restaurant.name, 48, 56);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text(restaurant.address || '', 48, 74);
  doc.text(`Phone: ${restaurant.phone || ''}  |  Email: ${restaurant.email || ''}`, 48, 88);

  doc.setDrawColor(210);
  doc.line(48, 104, 547, 104);

  doc.setTextColor(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`Tax Invoice — Table ${session.tableNumber}`, 48, 128);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Session ID: ${session.id}`, 48, 146);
  doc.text(`Guest: ${session.customerName || 'Walk-in Guest'}`, 48, 160);
  doc.text(`Payment Status: ${session.paymentStatus}${session.paymentMethod ? ` (${session.paymentMethod})` : ''}`, 48, 174);
  if (session.transactionRef) {
    doc.text(`Transaction Ref: ${session.transactionRef}`, 48, 188);
  }
  doc.text(`Issued: ${new Date().toLocaleString()}`, 360, 146);

  let y = 216;
  doc.setFillColor(244, 240, 232);
  doc.rect(48, y - 14, 499, 22, 'F');
  doc.setFont('helvetica', 'bold');
  doc.text('Item', 56, y);
  doc.text('Qty', 340, y, { align: 'right' });
  doc.text('Rate', 430, y, { align: 'right' });
  doc.text('Total', 538, y, { align: 'right' });
  y += 22;

  doc.setFont('helvetica', 'normal');
  const allItems = orders.flatMap((o) => o.items);
  for (const item of allItems) {
    if (y > 720) {
      doc.addPage();
      y = 60;
    }
    doc.text(item.name.slice(0, 48), 56, y);
    doc.text(String(item.quantity), 340, y, { align: 'right' });
    doc.text(`${currency}${item.unitPrice.toFixed(2)}`, 430, y, { align: 'right' });
    doc.text(`${currency}${item.lineTotal.toFixed(2)}`, 538, y, { align: 'right' });
    y += 18;
  }

  y += 12;
  doc.line(310, y, 547, y);
  y += 18;

  const summaryRows: Array<[string, string]> = [
    ['Subtotal', `${currency}${session.subtotal.toFixed(2)}`],
    [`GST (${restaurant.taxRatePercent}%)`, `${currency}${session.taxAmount.toFixed(2)}`],
    [`Service Charge (${restaurant.serviceChargePercent}%)`, `${currency}${(session.serviceChargeAmount || 0).toFixed(2)}`],
    ['Discount', `- ${currency}${(session.discountAmount || 0).toFixed(2)}`],
    ['Adjustment', `${currency}${(session.manualAdjustment || 0).toFixed(2)}`],
  ];

  for (const [label, val] of summaryRows) {
    doc.text(label, 320, y);
    doc.text(val, 538, y, { align: 'right' });
    y += 16;
  }

  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Grand Total', 320, y);
  doc.text(`${currency}${session.grandTotal.toFixed(2)}`, 538, y, { align: 'right' });

  doc.save(`invoice-table-${session.tableNumber}-${session.id}.pdf`);
}

export function exportAllTableQrPdf(restaurant: Restaurant, tables: RestaurantTable[], baseUrl: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${restaurant.name} — Table QR Directory`, 48, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('Scan any table link or QR code to launch direct table ordering.', 48, 70);

  let y = 104;
  tables.forEach((table, idx) => {
    if (y > 740) {
      doc.addPage();
      y = 60;
    }
    const url = `${baseUrl}/restaurant/${restaurant.id}/menu?table=${table.tableNumber}&token=${table.qrToken}`;
    doc.setDrawColor(215);
    doc.roundedRect(48, y - 16, 499, 54, 4, 4);
    doc.setTextColor(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Table ${table.tableNumber} · ${table.zone} (${table.capacity} seats)`, 62, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(`Status: ${table.qrActive ? 'Active' : 'Disabled'}  |  Token: ${table.qrToken}`, 62, y + 20);
    doc.text(url.slice(0, 88), 62, y + 32);
    y += 66;
    if (idx === tables.length - 1) {
      doc.setFontSize(9);
      doc.text(`Generated via RestaurantOS on ${new Date().toLocaleDateString()}`, 48, Math.min(y + 12, 800));
    }
  });

  doc.save(`${restaurant.id}-table-qr-codes.pdf`);
}

export function exportFinancialReport(
  format: 'xlsx' | 'csv' | 'pdf',
  restaurant: Restaurant,
  orders: Order[],
  sessions: TableSession[],
) {
  const rows = orders.map((order) => {
    const session = sessions.find((s) => s.id === order.sessionId);
    return {
      OrderCode: order.orderCode,
      Table: order.tableNumber,
      Guest: order.customerName || 'Walk-in Guest',
      Status: order.status,
      ItemsCount: order.items.reduce((acc, i) => acc + i.quantity, 0),
      Subtotal: Number(order.subtotal.toFixed(2)),
      Tax: Number((order.taxAmount || 0).toFixed(2)),
      ServiceCharge: Number((order.serviceChargeAmount || 0).toFixed(2)),
      GrandTotal: Number(order.grandTotal.toFixed(2)),
      PaymentStatus: session?.paymentStatus || 'Unpaid',
      PaymentMethod: session?.paymentMethod || '-',
      CreatedAt: order.createdAt || '',
    };
  });

  if (format === 'pdf') {
    const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text(`${restaurant.name} — Sales & Billing Report`, 40, 44);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    let y = 76;
    doc.text('Order', 40, y);
    doc.text('Table', 120, y);
    doc.text('Guest', 175, y);
    doc.text('Status', 320, y);
    doc.text('Total', 440, y);
    doc.text('Payment', 520, y);
    doc.text('Method', 620, y);
    y += 14;
    doc.line(40, y - 6, 780, y - 6);
    for (const r of rows) {
      if (y > 540) {
        doc.addPage();
        y = 50;
      }
      doc.text(r.OrderCode, 40, y);
      doc.text(r.Table, 120, y);
      doc.text(r.Guest.slice(0, 24), 175, y);
      doc.text(r.Status, 320, y);
      doc.text(`${r.GrandTotal.toFixed(2)}`, 440, y);
      doc.text(r.PaymentStatus, 520, y);
      doc.text(r.PaymentMethod.slice(0, 24), 620, y);
      y += 16;
    }
    doc.save(`${restaurant.id}-financial-report.pdf`);
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'SalesReport');

  if (format === 'csv') {
    XLSX.writeFile(workbook, `${restaurant.id}-financial-report.csv`, { bookType: 'csv' });
  } else {
    XLSX.writeFile(workbook, `${restaurant.id}-financial-report.xlsx`, { bookType: 'xlsx' });
  }
}
