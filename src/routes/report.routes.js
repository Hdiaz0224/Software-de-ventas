const router = require("express").Router();

const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const controller = require("../controllers/report.controller");

// 🔍 LOGS DE DEBUG (DESPUÉS DE LOS require)
console.log("auth type:", typeof auth);
console.log("role type:", typeof role);
console.log("role('ADMIN') type:", typeof role("ADMIN"));
console.log("controller.stockAlerts type:", typeof controller.stockAlerts);

router.get("/stock-alerts", auth, role("ADMIN"), controller.stockAlerts);
router.get("/pedido-pdf", auth, role("ADMIN"), controller.generateOrderPDF);

module.exports = router;
