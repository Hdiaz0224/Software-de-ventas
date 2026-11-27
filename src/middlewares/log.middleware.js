const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

module.exports = async (action, entity, entityId, userId, data) => {
  await prisma.transactionLog.create({
    data: {
      action,
      entity,
      entityId,
      userId,
      data
    }
  });
};
