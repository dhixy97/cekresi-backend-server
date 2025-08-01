// routes/resiRoutes.js
const express = require("express");
const router = express.Router();
const Resi = require("../models/Resi");
const generateNomorResiAngka = require("../utils/generateResi");

const toUpperSafe = (str) => (str ? str.toUpperCase() : "");

const generateKodePetugas = () => {
  const now = new Date();
  const kodeAcak = Math.floor(100000000 + Math.random() * 900000000); // 9 digit
  const tanggal = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  return `${kodeAcak}/${tanggal}/LA`;
};

// POST: Tambah Resi
router.post("/", async (req, res) => {
  try {
    const { cabang, nama, alamat, namaBarang, wilayah, jumlah, berat, jenis, status } = req.body;

    if (!cabang?.nama || !cabang?.noTelp || !cabang?.alamat) {
      return res.status(400).json({ error: "Data cabang tidak lengkap" });
    }

    const noResi = await generateNomorResiAngka();

    const newResi = new Resi({
      resi: noResi,
      cabang: {
        nama: toUpperSafe(cabang.nama),
        noTelp: toUpperSafe(cabang.noTelp),
        alamat: toUpperSafe(cabang.alamat),
      },
      nama: toUpperSafe(nama),
      alamat: toUpperSafe(alamat),
      namaBarang: toUpperSafe(namaBarang),
      wilayah: {
        provinsi: toUpperSafe(wilayah.provinsi),
        kota: toUpperSafe(wilayah.kota),
        kecamatan: toUpperSafe(wilayah.kecamatan),
        kelurahan: toUpperSafe(wilayah.kelurahan),
        kodepos: wilayah.kodePos,
      },
      jumlah,
      berat,
      jenis,
      status: status || "Pending",
      posisiBarang: [
        {
          status: "Pending",
          keterangan: "Resi berhasil dibuat, menunggu proses pengiriman.",
        },
      ],
    });

    await newResi.save();
    res.status(201).json({ message: "Resi berhasil disimpan", resi: newResi });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menyimpan resi", error: err.message });
  }
});

// GET semua resi
router.get("/", async (_req, res) => {
  try {
    const semuaResi = await Resi.find().sort({ createdAt: -1 });
    res.status(200).json(semuaResi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data resi", error: err.message });
  }
});

// GET detail resi
router.get("/:noresi", async (req, res) => {
  try {
    const resi = await Resi.findOne({ resi: req.params.noresi });
    if (!resi) return res.status(404).json({ message: "Resi tidak ditemukan" });
    res.status(200).json(resi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil detail resi", error: err.message });
  }
});

// PUT: Update status posisi
router.put("/:noresi/posisi", async (req, res) => {
  const { status } = req.body;
  const { noresi } = req.params;

  if (!status) {
    return res.status(400).json({ error: "Status wajib diisi" });
  }

  try {
    const resi = await Resi.findOne({ resi: noresi });
    if (!resi) {
      return res.status(404).json({ error: "Resi tidak ditemukan" });
    }

    const kodePetugas = generateKodePetugas();
    const now = new Date();

    let keterangan = "";

    if (status === "Diterima") {
      keterangan = `Barang diterima oleh ${resi.nama}`;
    } else {
      keterangan = `Barang Diloper Oleh Petugas : ${kodePetugas}`;
    }

    resi.posisiBarang.push({ tanggal: now, keterangan, status });
    resi.status = status;

    await resi.save();

    res.status(200).json({
      message: "Posisi barang berhasil diupdate",
      posisiBaru: {
        status,
        keterangan,
        tanggal: now,
        kodePetugas: status === "Diterima" ? null : kodePetugas,
      },
    });
  } catch (err) {
    console.error("Gagal update posisi:", err);
    res.status(500).json({ error: "Gagal update posisi barang" });
  }
});


module.exports = router;
