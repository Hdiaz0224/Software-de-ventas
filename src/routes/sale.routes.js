const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const controller = require("../controllers/sale.controller");

router.post("/", auth, controller.createSale);

module.exports = router;
