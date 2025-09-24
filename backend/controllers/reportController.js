const pdf = require("pdfkit");
const Sale = require("../models/Sale");
const Farmer = require("../models/Farmer");

exports.sellingReport = async (req, res) => {
  const doc = new pdf({ margin: 40 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=selling_report.pdf");
  doc.pipe(res);
  const sales = await Sale.find().populate("member");

  doc.fontSize(18).text("Sahakari - Selling Report", { align: "center" });
  doc.moveDown();

  // Table header
  doc.fontSize(11);
  const headers = ["Customer", "Customer Name", "Fertilizer", "Qty", "Rate", "Amount"];
  const colWidths = [120, 140, 140, 50, 60, 100];
  const rowHeight = 22;
  const startX = doc.page.margins.left;
  let y = doc.y;
  let x = startX;
  const totalWidth = colWidths.reduce((a,b)=>a+b,0);

  // Header row with border
  doc.rect(startX, y, totalWidth, rowHeight).stroke();
  headers.forEach((h, idx) => {
    const cellX = startX + colWidths.slice(0, idx).reduce((a,b)=>a+b,0);
    doc.text(h, cellX + 6, y + 6, { width: colWidths[idx] - 12 });
    // vertical separator
    if (idx > 0) doc.moveTo(cellX, y).lineTo(cellX, y + rowHeight).stroke();
  });
  y += rowHeight;

  let grandTotal = 0;
  for (const s of sales) {
    for (const i of s.items) {
      const row = [s.member?.name || "-", s.customerName || "-", i.name, String(i.qty), `₹${i.rate}`, `₹${i.amount}`];
      grandTotal += i.amount;
      // Row box
      doc.rect(startX, y, totalWidth, rowHeight).stroke();
      // Cells
      row.forEach((cell, idx) => {
        const cellX = startX + colWidths.slice(0, idx).reduce((a,b)=>a+b,0);
        doc.text(String(cell), cellX + 6, y + 6, { width: colWidths[idx] - 12 });
        if (idx > 0) doc.moveTo(cellX, y).lineTo(cellX, y + rowHeight).stroke();
      });
      y += rowHeight + 6; // spacing between rows
      if (y > doc.page.height - 80) { doc.addPage(); y = doc.y; }
    }
  }

  y += 10;
  doc.fontSize(14).text(`Grand Total: ₹${grandTotal}`, startX, y);

  doc.end();
};

exports.croploanReport = async (req, res) => {
  const doc = new pdf({ margin: 40 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=croploan_report.pdf");
  doc.pipe(res);
  const farmers = await Farmer.find();

  doc.fontSize(18).text("Sahakari - Crop Loan Report", { align: "center" });
  doc.moveDown();

  const headers = ["Farmer", "Crop", "Loan Amount", "Status"];
  const colWidths = [200, 160, 120, 120];
  const rowHeight = 22;
  const startX = doc.page.margins.left;
  let y = doc.y;
  const totalWidth = colWidths.reduce((a,b)=>a+b,0);
  doc.fontSize(11);
  // Header
  doc.rect(startX, y, totalWidth, rowHeight).stroke();
  headers.forEach((h, idx) => {
    const cellX = startX + colWidths.slice(0, idx).reduce((a,b)=>a+b,0);
    doc.text(h, cellX + 6, y + 6, { width: colWidths[idx] - 12 });
    if (idx > 0) doc.moveTo(cellX, y).lineTo(cellX, y + rowHeight).stroke();
  });
  y += rowHeight;

  for (const f of farmers) {
    const row = [f.name, f.crop || "-", `₹${f.loanAmount || 0}`, f.status || "-" ];
    // Row box
    doc.rect(startX, y, totalWidth, rowHeight).stroke();
    row.forEach((cell, idx) => {
      const cellX = startX + colWidths.slice(0, idx).reduce((a,b)=>a+b,0);
      doc.text(String(cell), cellX + 6, y + 6, { width: colWidths[idx] - 12 });
      if (idx > 0) doc.moveTo(cellX, y).lineTo(cellX, y + rowHeight).stroke();
    });
    y += rowHeight + 6;
    if (y > doc.page.height - 80) { doc.addPage(); y = doc.y; }
  }

  doc.end();
};

// Sales analytics for charts
exports.analytics = async (req, res) => {
  try {
    const sales = await Sale.find().populate("seller", "name");
    // Aggregate fertilizer totals
    const fertilizerMap = new Map();
    let maxDays = 30;
    const today = new Date();
    const dayKey = (d) => d.toISOString().slice(0,10);
    const dailyMap = new Map();
    const sellerMap = new Map();

    for (const s of sales) {
      const date = s.completedAt ? new Date(s.completedAt) : new Date(s.createdAt);
      const dkey = dayKey(date);
      dailyMap.set(dkey, (dailyMap.get(dkey) || 0) + (s.totalAmount || s.items.reduce((t,i)=>t+i.amount,0)));
      const sellerName = s.seller?.name || "Unknown";
      const prevSeller = sellerMap.get(sellerName) || { totalAmount: 0, totalQty: 0 };
      const saleAmount = s.totalAmount || s.items.reduce((t,i)=>t+i.amount,0);
      const saleQty = s.items.reduce((t,i)=>t+i.qty,0);
      prevSeller.totalAmount += saleAmount;
      prevSeller.totalQty += saleQty;
      sellerMap.set(sellerName, prevSeller);
      for (const it of s.items) {
        const prev = fertilizerMap.get(it.name) || { totalQty: 0, totalAmount: 0 };
        prev.totalQty += it.qty;
        prev.totalAmount += it.amount;
        fertilizerMap.set(it.name, prev);
      }
    }

    // Build last N days series
    const dailySales = [];
    for (let i = maxDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const k = dayKey(d);
      dailySales.push({ date: k, totalAmount: dailyMap.get(k) || 0 });
    }

    const fertilizerTotals = Array.from(fertilizerMap.entries()).map(([name, v]) => ({ name, ...v }))
      .sort((a,b)=>b.totalAmount - a.totalAmount);
    const sellerTotals = Array.from(sellerMap.entries()).map(([seller, v]) => ({ seller, ...v }))
      .sort((a,b)=>b.totalAmount - a.totalAmount);

    res.json({ fertilizerTotals, sellerTotals, dailySales });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
