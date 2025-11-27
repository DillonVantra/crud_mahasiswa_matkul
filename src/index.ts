import express, { Request, Response } from "express";
import path from "path";

import sequelize from "./config/database";
import Mahasiswa from "./models/Mahasiswa";
import MataKuliah from "./models/MataKuliah";
import MahasiswaMatkul from "./models/MahasiswaMatkul";

import MataKuliahRoutes from "./routes/MataKuliahRoutes";
import MahasiswaRoutes from "./routes/MahasiswaRoutes";
import MahasiswaMatkulRoutes from "./routes/MahasiswaMatkulRoutes";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware -> katanya untuk baca file JSON/Form
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setting view engine, pakai EJS
// Set folder views untuk berada di root
app.set("views", path.join(__dirname, "../views"));
app.set("view engine", "ejs");

// Rute sederhana
app.get("/", (req: Request, res: Response) => {
  res.send("Bangun dari 0");
});

// Semua URL yang berawalan "/matkul" akan diurus oleh mataKuliahRoutes
app.use("/matkul", MataKuliahRoutes);

app.use("/mhs", MahasiswaRoutes);

app.use("/mhsmatkul", MahasiswaMatkulRoutes);

// Jalankan server
const startServer = async () => {
  try {
    // Tes koneksi database dengan sequelize
    await sequelize.authenticate();
    console.log("Database terkoneksi 😎");

    // Mahasiswa bisa punya banyak Matkul LEWAT tabel Krs
    Mahasiswa.belongsToMany(MataKuliah, {
      through: MahasiswaMatkul, // Nama tabel perantara
      foreignKey: "mahasiswaId",
      as: "listMataKuliah", // Alias biar enak saat query (include)
    });

    // MataKuliah bisa diambil banyak Mahasiswa LEWAT tabel Krs
    MataKuliah.belongsToMany(Mahasiswa, {
      through: MahasiswaMatkul,
      foreignKey: "mataKuliahId",
      as: "listMahasiswa",
    });

    // Sync akan mengecek: "Apakah tabel 'mahasiswa' sudah ada di Postgres?"
    // Kalau belum, dia akan buatkan otomatis (CREATE TABLE).
    // force: false artinya "Kalau tabel sudah ada, jangan dihapus".
    // alter: true artinya "Kalau kita ubah kolom di kodingan, update tabelnya".
    await sequelize.sync({ alter: true });
    console.log(
      "Model Mahasiswa, MataKuliah, dan MahasiswaMatkul berhasil disinkronisasi! 😁"
    );

    // Nyalakan server
    app.listen(PORT, () => {
      console.log(`Server berjalan di port: ${PORT}`);
    });
  } catch (error) {
    console.error("Gagal menjalankan server 😵:", error);
  }
};

startServer();
