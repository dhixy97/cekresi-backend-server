const express = require("express");
const router = express.Router();
const daftarCabang = require("../data/cabang");

// GET /api/cabang
router.get("/", (req, res) => {
  res.json(daftarCabang);
});

module.exports = router;
