import { Model, DataTypes, Optional } from "sequelize";
import sequelize from "../config/database";
import * as dotenv from "dotenv";

dotenv.config();

// Interface Mahasiswa
interface MahasiswaAttr {
  id: number;
  nim: number;
  nama: string;
  jurusan: string;
}

// Interface Creation: Definisi saat kita mau INPUT data baru
//    Kenapa dipisah? Karena saat input, kita TIDAK butuh 'id' (Auto Increment).
//    Jadi kita buat 'id' menjadi Optional.
interface MahasiswaCreationAttr extends Optional<MahasiswaAttr, "id"> {}

class Mahasiswa
  extends Model<MahasiswaAttr, MahasiswaCreationAttr>
  implements MahasiswaAttr
{
  // Tanda seru (!) artinya: "TS, percayalah, variabel ini pasti ada isinya nanti"
  public id!: number;
  public nim!: number;
  public nama!: string;
  public jurusan!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Mahasiswa.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    nim: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    nama: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    jurusan: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  { sequelize, tableName: "mahasiswa" }
);

export default Mahasiswa;
