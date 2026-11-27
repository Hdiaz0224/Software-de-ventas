const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.checkAndUpdateStock = async (tx, productId, branchId, quantity) => {
  const stock = await tx.stock.findFirst({
    where: {
      productId,
      branchId
    }
  });

  if (!stock) {
    throw new Error("Stock no encontrado");
  }

  if (stock.quantity < quantity) {
    throw new Error("Stock insuficiente");
  }

  await tx.stock.update({
    where: { id: stock.id },
    data: {
      quantity: {
        decrement: quantity
      }
    }
  });
};
