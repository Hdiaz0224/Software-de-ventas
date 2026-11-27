const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

exports.getLowRotationProducts = async (days = 30, minSales = 3) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const products = await prisma.product.findMany({
    include: {
      details: {
        where: {
          sale: { date: { gte: since } }
        }
      }
    }
  });

  return products
    .map(p => ({
      id: p.id,
      name: p.name,
      laboratory: p.laboratory,
      salesCount: p.details.length
    }))
    .filter(p => p.salesCount < minSales);
};
