const prisma = require("../config/prisma");
const PDFDocument = require("pdfkit");
const { createLog } = require("../services/log.service");

/**
 *  ALERTAS DE STOCK DINÁMICAS
 * - BAJO STOCK  → stock <= minStock
 * - STOCK ALTO  → stock >= maxStock
 */
const stockAlerts = async (req, res) => {
  try {
    const stocks = await prisma.stock.findMany({
      include: {
        product: {
          select: {
            name: true,
            laboratory: true
          }
        },
        branch: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    const alerts = stocks.map((s) => {
      let status = "OK";

      if (s.quantity <= s.minStock) {
        status = "BAJO_STOCK";
      } else if (s.quantity >= s.maxStock) {
        status = "TOPE_ALCANZADO";
      }

      return {
        branchId: s.branch.id,
        branchName: s.branch.name,
        product: s.product.name,
        laboratory: s.product.laboratory,
        quantity: s.quantity,
        minStock: s.minStock,
        maxStock: s.maxStock,
        status
      };
    });

    res.json(alerts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error generando alertas de stock" });
  }
};

/**
 * 🧾 GENERAR PEDIDO AUTOMÁTICO (SIN PDF AÚN)
 * - Solo productos bajo stock
 * - Agrupado por proveedor
 */
const generateOrderPDF = async (req, res) => {
  try {
    const stocks = await prisma.stock.findMany({
      where: {
        quantity: {
          lte: prisma.stock.fields.minStock
        }
      },
      include: {
        product: {
          select: {
            name: true,
            laboratory: true
          }
        },
        branch: true
      }
    });

    if (stocks.length === 0) {
      return res.status(404).json({
        message: "No hay productos con bajo stock"
      });
    }

    // Agrupar por laboratorio
    const grouped = {};

    stocks.forEach((s) => {
      const lab = s.product.laboratory;

      if (!grouped[lab]) grouped[lab] = [];

      grouped[lab].push({
        product: s.product.name,
        quantityToOrder: s.maxStock - s.quantity
      });
    });

    // Crear PDF
    const doc = new PDFDocument({ margin: 40 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=pedido_lady_colors.pdf"
    );

    doc.pipe(res);

    doc.fontSize(18).text("PEDIDO AUTOMÁTICO – Lady Color’s", {
      align: "center"
    });

    doc.moveDown();
    doc.fontSize(12).text(`Fecha: ${new Date().toLocaleDateString()}`);
    doc.moveDown(2);

    Object.keys(grouped).forEach((lab) => {
      doc.fontSize(14).text(`Laboratorio: ${lab}`, { underline: true });
      doc.moveDown(0.5);

      grouped[lab].forEach((item) => {
        doc
          .fontSize(12)
          .text(`- ${item.product}: pedir ${item.quantityToOrder} unidades`);
      });

      doc.moveDown();
    });
// 👉 LOG DE AUDITORÍA (AQUÍ SÍ VA)
await createLog({
  action: "GENERATE",
  entity: "ORDER_PDF",
  details: `Pedido automático generado con ${stocks.length} productos`,
  userId: req.user?.id || null,
});

    doc.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error generando el PDF de pedido"
    });
  }
};

module.exports = {
  stockAlerts,
  generateOrderPDF
};
