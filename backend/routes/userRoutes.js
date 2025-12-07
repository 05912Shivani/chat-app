// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { listUsers } = require("../controllers/userController");

router.get("/list", listUsers);

module.exports = router;

