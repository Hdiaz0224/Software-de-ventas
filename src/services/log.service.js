const prisma = require("../config/prisma");

/**
 * Crear un log del sistema
 */
async function createLog({
  action,
  entity,
  entityId = null,
  details = null,
  userId = null,
  branchId = null,
}) {
  return prisma.log.create({
    data: {
      action,
      entity,
      entityId,
      details,
      userId,
      branchId,
    },
  });
}

module.exports = {
  createLog,
};
