import { Model, DataTypes, Optional } from "sequelize";
import sequelize from "../config/database";
import dotenv from "dotenv";

dotenv.config();

interface MataKuliahAttr {
  id: number;
  mataKuliah: string;
  sks: number;

  hari: "senin" | "selasa" | "rabu" | "kamis" | "jumat" | "sabtu" | "minggu";
  jamMulai: string;
  jamSelesai: string;
}

interface MataKuliahCreationAttr extends Optional<MataKuliahAttr, "id"> {}

class MataKuliah
  extends Model<MataKuliahAttr, MataKuliahCreationAttr>
  implements MataKuliahAttr
{
  public id!: number;
  public mataKuliah!: string;
  public sks!: number;
  public hari!:
    | "senin"
    | "selasa"
    | "rabu"
    | "kamis"
    | "jumat"
    | "sabtu"
    | "minggu";
  public jamMulai!: string;
  public jamSelesai!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

MataKuliah.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    mataKuliah: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    sks: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    hari: {
      type: DataTypes.ENUM(
        "senin",
        "selasa",
        "rabu",
        "kamis",
        "jumat",
        "sabtu",
        "minggu"
      ),
      allowNull: false,
    },
    jamMulai: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    jamSelesai: {
      type: DataTypes.TIME,
      allowNull: false,
    },
  },
  { sequelize, tableName: "matkul" }
);

export default MataKuliah;
