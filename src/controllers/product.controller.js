const prisma = require("../config/prisma");
const { createLog } = require("../services/log.service");


exports.getAll = async (req, res) => {
  const products = await prisma.product.findMany({
    include: { stocks: true }
  });
  res.json(products);
};

exports.create = async (req, res) => {
  try {
    const { name, barcode, price, laboratory, stock } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        barcode,
        price,
        laboratory,
        stocks: {
          create: {
            quantity: stock.quantity,
            minStock: stock.minStock,
            maxStock: stock.maxStock,
            branchId: stock.branchId
          }
        }
      },
      include: { stocks: true }
    });

    await createLog({
      action: "CREATE",
      entity: "PRODUCT",
      entityId: product.id,
      details: `Producto creado: ${product.name}`,
      userId: req.user?.id || null,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creando producto" });
  }
};


exports.update = async (req, res) => {
  const product = await prisma.product.update({
    where: { id: Number(req.params.id) },
    data: req.body
  });

  await createLog({
    action: "UPDATE",
    entity: "PRODUCT",
    entityId: product.id,
    details: "Producto actualizado",
    userId: req.user?.id || null,
  });

  res.json(product);
};



// 👉 ESTA ES LA FUNCIÓN DE LÍMITES DE STOCK
exports.updateLimits = async (req, res) => {
  const { minStock, maxStock } = req.body;

  const stock = await prisma.stock.update({
    where: { id: Number(req.params.id) },
    data: { minStock, maxStock }
  });

  await createLog({
    action: "UPDATE",
    entity: "STOCK",
    entityId: stock.id,
    details: `Límites actualizados (min:${minStock}, max:${maxStock})`,
    branchId: stock.branchId,
    userId: req.user?.id || null
  });

  res.json(stock);
};


exports.remove = async (req, res) => {
  await prisma.product.delete({
    where: { id: Number(req.params.id) }
  });

  await createLog({
    action: "DELETE",
    entity: "PRODUCT",
    entityId: Number(req.params.id),
    details: "Producto eliminado",
    userId: req.user?.id || null,
  });

  res.json({ msg: "Producto eliminado" });
};

