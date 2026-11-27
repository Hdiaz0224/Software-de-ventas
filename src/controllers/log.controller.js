const prisma = require("../config/prisma");

exports.getAll = async (req, res) => {
  const logs = await prisma.log.findMany({
    orderBy: { createdAt: "desc" },
  });

  res.json(logs);
};
