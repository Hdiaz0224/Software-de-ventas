exports.syncPending = async () => {
  const pending = await prisma.syncLog.findMany({
    where: { synced: false }
  });

  for (const item of pending) {
    try {
      // enviar a API ONLINE
      await sendToCloud(item);
      await prisma.syncLog.update({
        where: { id: item.id },
        data: { synced: true }
      });
    } catch (err) {
      console.log("Sync fallido", err.message);
    }
  }
};
