const express = require('express');
const cors = require('cors');

const connectDB = require("./config/db")
const dotenv = require('dotenv')

// koneksi monggoDB
dotenv.config();
connectDB()
const app = express();
app.use(express.json());


const wilayahRoute = require('./routes/wilayahRoute');

app.use(cors()); // agar Next.js bisa fetch dari domain berbeda

app.get("/", (req, res) => {
  res.send("Server is running");
});

app.use('/api/wilayah', wilayahRoute);

const resiRoutes = require('./routes/resiRouter')
app.use('/api/resi', resiRoutes)

// Route untuk cabang
const cabangRoute = require("./routes/cabangRoute");
app.use("/api/cabang", cabangRoute);
// 

// Route auth login
const authRoute = require('./routes/authRoute')
app.use("/api/auth", authRoute)
// 

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
