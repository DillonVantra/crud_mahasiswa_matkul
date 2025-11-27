import { Model, DataTypes } from "sequelize";
import sequelize from "../config/database";

// Disini tidak ada interface karena cuma model sederhana

class MahasiswaMatkul extends Model {}

MahasiswaMatkul.init(
  {
    // Kita bisa menambahkan kolom 'nilai' atau 'semester' disini nanti
    // Untuk sekarang, biarkan kosong. Sequelize akan otomatis
    // membuat kolom foreign key (mahasiswaId & mataKuliahId)
    // berdasarkan definisi relasi di index.ts nanti.
  },
  {
    sequelize,
    tableName: "mahasiswa_matkul",
    timestamps: false,
  }
);

export default MahasiswaMatkul