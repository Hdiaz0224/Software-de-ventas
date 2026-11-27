// generateToken.js
const jwt = require("jsonwebtoken");

const token = jwt.sign(
  { id: 1, role: "ADMIN" },
  "supersecretkey",
  { expiresIn: "7d" }
);

console.log(token);
