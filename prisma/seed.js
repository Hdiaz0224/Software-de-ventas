const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const branch = await prisma.branch.create({
    data: { name: "Lady Color’s Principal" }
  });

  await prisma.product.create({
    data: {
      name: "Esmalte Rojo",
      barcode: "123456789",
      price: 5000,
      laboratory: "LAB A",
      stocks: {
        create: {
          quantity: 2,
          minStock: 3,
          maxStock: 15,
          branchId: branch.id
        }
      }
    }
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(e => {
    console.error(e);
    prisma.$disconnect();
  });
