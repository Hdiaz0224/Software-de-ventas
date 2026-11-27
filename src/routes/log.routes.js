const router = require("express").Router();
const controller = require("../controllers/log.controller");
const auth = require("../middlewares/auth.middleware");
const role = require("../middlewares/role.middleware");


router.get("/", auth, role("ADMIN"), controller.getAll);

module.exports = router;
