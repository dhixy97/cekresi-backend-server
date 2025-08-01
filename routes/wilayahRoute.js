const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/nestedWilayah.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

const decode = (str) => decodeURIComponent(str);

// Ambil semua data (tidak disarankan untuk frontend)
router.get("/", (req, res) => {
  try {
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Gagal membaca data wilayah" });
  }
});

// Ambil daftar provinsi
router.get("/provinces", (req, res) => {
  try {
    const result = Object.entries(data).map(([code, prov]) => ({
      code,
      name: prov.province_name,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Gagal membaca data wilayah" });
  }
});

// Ambil daftar kota/kabupaten berdasarkan provinsi
router.get("/cities/:provinceCode", (req, res) => {
  const { provinceCode } = req.params;

  const province = data[provinceCode];
  if (!province) {
    return res.status(404).json({ message: "Provinsi tidak ditemukan" });
  }

  const cities = Object.keys(province.cities);
  res.json(cities);
});

// Ambil semua kecamatan berdasarkan kota
router.get("/districts/:provinceCode/:cityName", (req, res) => {
  const { provinceCode, cityName } = req.params;

  const province = data[provinceCode];
  if (!province) {
    return res.status(404).json({ message: "Provinsi tidak ditemukan" });
  }

  const city = decode(cityName); // Pastikan nama kota di-decode dari URL
  const cityData = province.cities[city];

  if (!cityData) {
    return res.status(404).json({ message: "Kota/Kabupaten tidak ditemukan" });
  }

  const districts = Object.keys(cityData);
  res.json(districts);
});

// Ambil semua kelurahan berdasarkan kecamatan
router.get("/villages/:provinceCode/:cityName/:districtName", (req, res) => {
  const { provinceCode, cityName, districtName } = req.params;

  const province = data[provinceCode];
  if (!province) {
    return res.status(404).json({ message: "Provinsi tidak ditemukan" });
  }

  const city = decode(cityName);
  const cityData = province.cities[city];
  if (!cityData) {
    return res.status(404).json({ message: "Kota/Kabupaten tidak ditemukan" });
  }

  const district = decode(districtName);
  const districtData = cityData[district];
  if (!districtData) {
    return res.status(404).json({ message: "Kecamatan tidak ditemukan" });
  }

  // Ambil semua nama kelurahan beserta kode pos
  const villages = Object.entries(districtData).map(([name, postal]) => ({
    name,
    postalCode: postal
  }));

  res.json(villages);
});



// GET kode pos berdasarkan provinsi, kota, kecamatan, dan kelurahan
router.get('/postal-code/:provinceCode/:cityName/:districtName/:villageName', (req, res) => {
  const { provinceCode, cityName, districtName, villageName } = req.params;

  const province = data[provinceCode];
  if (!province) {
    return res.status(404).json({ message: 'Provinsi tidak ditemukan' });
  }

  const city = province.cities[decodeURIComponent(cityName)];
  if (!city) {
    return res.status(404).json({ message: 'Kota tidak ditemukan' });
  }

  const district = city[decodeURIComponent(districtName)];
  if (!district) {
    return res.status(404).json({ message: 'Kecamatan tidak ditemukan' });
  }

  const postalCode = district[decodeURIComponent(villageName)];
  if (!postalCode) {
    return res.status(404).json({ message: 'Kelurahan tidak ditemukan' });
  }

  res.json({ kodepos: postalCode });
});

module.exports = router;
