const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");
const controller = require("../controllers/product.controller");

router.get("/", auth, controller.getAll);
router.post("/", auth, role("ADMIN"), controller.create);
router.put("/:id", auth, role("ADMIN"), controller.update);

// 👉 RUTA PARA EDITAR LÍMITES DE STOCK (ADMIN)
router.put("/:id/limits", auth, role("ADMIN"), controller.updateLimits);

router.delete("/:id", auth, role("ADMIN"), controller.remove);

module.exports = router;
