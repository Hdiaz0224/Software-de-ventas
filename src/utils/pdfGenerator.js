const PDFDocument = require("pdfkit");

module.exports = (pedido, res) => {
  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=pedido.pdf");

  doc.pipe(res);

  doc.fontSize(18).text("PEDIDO AUTOMÁTICO - LADY COLOR´S", { align: "center" });
  doc.moveDown();

  pedido.forEach(lab => {
    doc.fontSize(14).text(`Laboratorio: ${lab.laboratory}`);
    doc.moveDown(0.5);

    lab.products.forEach(p => {
      doc.fontSize(12).text(
        `- ${p.name} | Stock actual: ${p.quantity} | Min: ${p.stockMin}`
      );
    });

    doc.moveDown();
  });

  doc.end();
};
