const fs = require("fs");
const path = require("path");

const rawData = require("../data/rawWilayah.json");

const result = {};

for (const provCode in rawData.postal) {
  const provDetail = rawData.province[provCode];
  if (!provDetail) continue;

  if (!result[provCode]) {
    result[provCode] = {
      ...provDetail,
      cities: {},
    };
  }

  rawData.postal[provCode].forEach((entry) => {
    const city = entry.city.toUpperCase();
    const subDistrict = entry.sub_district.toUpperCase();
    const urban = entry.urban.toUpperCase();
    const postal = entry.postal_code;

    if (!result[provCode].cities[city]) {
      result[provCode].cities[city] = {};
    }

    if (!result[provCode].cities[city][subDistrict]) {
      result[provCode].cities[city][subDistrict] = {};
    }

    if (!result[provCode].cities[city][subDistrict][urban]) {
      result[provCode].cities[city][subDistrict][urban] = postal;
    }
  });
}

// Simpan hasil ke file baru
const outputPath = path.join(__dirname, "../data/nestedWilayah.json");
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), "utf-8");

console.log("✅ Refactor selesai disimpan ke nestedWilayah.json");
