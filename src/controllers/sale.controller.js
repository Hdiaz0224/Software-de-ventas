const { checkAndUpdateStock } = require("../services/stock.service");
const prisma = require("../config/prisma");

exports.createSale = async (req, res) => {
  try {
    const { products, branchId } = req.body;
    const userId = req.user.id;

    let total = 0;

    const sale = await prisma.$transaction(async (tx) => {

      // 1️ Crear venta (primero)
      const sale = await tx.sale.create({
        data: {
          total: 0, // temporal
          userId,
          branchId
        }
      });

      // 2️ Procesar productos
      for (const item of products) {
        const product = await tx.product.findUnique({
          where: { barcode: item.barcode }
        });

        if (!product) {
          throw new Error(`Producto no encontrado: ${item.barcode}`);
        }

        // Stock (MISMA transacción)
        await checkAndUpdateStock(tx, product.id, branchId, item.quantity);

        // Detalle de venta
        await tx.saleDetail.create({
          data: {
            saleId: sale.id,
            productId: product.id,
            quantity: item.quantity,
            price: product.price
          }
        });

        total += product.price * item.quantity;
      }

      // 3️ Actualizar total
      await tx.sale.update({
        where: { id: sale.id },
        data: { total }
      });

      // 4️ Log automático
      await tx.log.create({
        data: {
          action: "CREATE",
          entity: "SALE",
          entityId: sale.id,
          details: `Venta registrada con ${products.length} productos`,
          userId,
          branchId
        }
      });

      return sale;
    });

    res.json({
      message: "Venta registrada correctamente",
      sale
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
};
