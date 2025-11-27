import { Request, Response } from "express";
import { z } from "zod";
import sequelize from "../config/database";
import { Transaction } from "sequelize";

import Mahasiswa from "../models/Mahasiswa";
import MahasiswaMatkul from "../models/MahasiswaMatkul";
import MataKuliah from "../models/MataKuliah";

export const getMahasiswa = async (req: Request, res: Response) => {
  try {
    const data = await Mahasiswa.findAll();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ msg: "Gagal ambil data", error });
  }
};

const MahasiswaSchema = z.object({
  nim: z.number("NIM harus bertipe bilangan bulat"),
  nama: z.string("nama harus bertipe string"),
  jurusan: z.string("jurusan harus bertipe string"),
  mataKuliahIds: z
    .array(
      z.number(),
      "mataKuliah harus diisi dengan array bernilai bilangan bulat"
    )
    .optional(),
});

// Kedua variabel dibawah dibuat karena operasi create itu strict dan operasi update itu tidak strict
const MahasiswaCreateValidator = MahasiswaSchema;
// Partial() bisa berfungsi supay4 user cuma ngirim yang berubah dan bukan semua data cuy
// Jadi bakal ada data undefined yang masuk
const MahasiswaUpdateValidator = MahasiswaSchema.partial();

export const createMahasiswa = async (req: Request, res: Response) => {
  // 1. Mulai Transaksi (Siapkan wadah)
  const t = await sequelize.transaction();
  try {
    const dataTervalidasi = MahasiswaCreateValidator.parse(req.body);

    // --- VALIDASI TAMBAHAN (PENTING) ---
    // Cek dulu apakah SEMUA ID mata kuliah yang diminta benar-benar ada?
    // Biar errornya rapi, bukan error SQL yang aneh.
    if (
      dataTervalidasi.mataKuliahIds &&
      dataTervalidasi.mataKuliahIds.length > 0
    ) {
      const jumlahMatkul = await MataKuliah.count({
        where: {
          id: dataTervalidasi.mataKuliahIds, // Sequelize otomatis cek "IN [1, 5, 6]"
        },
        transaction: t, // Cek menggunakan transaksi juga
      });

      // Kalau user minta 2 ID (misal 5 dan 6), tapi di DB cuma nemu 1 (ID 5 doang)
      // Berarti ada ID palsu. Tolak!
      if (jumlahMatkul !== dataTervalidasi.mataKuliahIds.length) {
        throw new Error("Salah satu ID Mata Kuliah tidak ditemukan!");
      }
    }

    const dataSegar = await Mahasiswa.create(
      {
        nim: dataTervalidasi.nim,
        nama: dataTervalidasi.nama,
        jurusan: dataTervalidasi.jurusan,
      },
      {
        transaction: t,
      }
    );

    // Cek apakah user mengirim mataKuliahIds
    if (
      dataTervalidasi.mataKuliahIds &&
      dataTervalidasi.mataKuliahIds.length > 0
    ) {
      // LOGIKA MANY-TO-MANY:
      // Loop array ID tersebut, lalu masukkan ke tabel KRS satu per satu
      const mahasiswaMatkulPayload = dataTervalidasi.mataKuliahIds.map(
        (mkId) => ({
          mahasiswaId: dataSegar.id, // ID mahasiswa yang baru jadi
          mataKuliahId: mkId, // ID matkul dari request
        })
      );

      // Bulk Create (Masuk banyak sekaligus biar cepat)
      await MahasiswaMatkul.bulkCreate(mahasiswaMatkulPayload, {
        transaction: t,
      });
    }

    // Kalau sampai baris ini tidak ada error, baru simpan semuanya.
    await t.commit();

    return res.status(201).json(dataSegar);
  } catch (error) {
    // 5. ROLLBACK (Batalkan Semua)
    // Jika ada error apa pun (Validasi gagal, ID tidak ketemu, dll)
    // Hapus data mahasiswa yang tadi sempat dibuat.
    await t.rollback();

    if (error instanceof z.ZodError) {
      // Format error Zod menjadi Array yang rapi
      const formattedError = error.issues.map((err) => {
        return err.message;
      });

      return res.status(400).json({ message: formattedError });
    }

    return res.status(500).json({
      msg: "Gagal bikin data",
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
};

export const updateMahasiswa = async (req: Request, res: Response) => {
  try {
    const mahasiswaId = parseInt(req.params.id);
    const dataTervalidasi = MahasiswaUpdateValidator.parse(req.body);

    const isDataExist = await Mahasiswa.findByPk(mahasiswaId);

    if (!isDataExist) {
      return res.status(404).json({ msg: "Data tidak ditemukan" });
    }

    const [jumlahUpdate] = await Mahasiswa.update(dataTervalidasi, {
      where: { id: mahasiswaId },
    });

    if (jumlahUpdate === 0) {
      return res.status(200).json({ msg: "Data masih sama dengan yang lama" });
    }

    const dataSegar = await Mahasiswa.findByPk(mahasiswaId);

    return res.status(200).json(dataSegar);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Format error Zod menjadi Array yang rapi
      const formattedError = error.issues.map((err) => {
        return err.message;
      });

      return res.status(400).json({ message: formattedError });
    }

    return res.status(500).json({ msg: "Data gagal diperbarui", error });
  }
};

export const deleteMahasiswa = async (req: Request, res: Response) => {
  try {
    const mahasiswaId = parseInt(req.params.id);
    const isDataExist = await Mahasiswa.findByPk(mahasiswaId);

    if (!isDataExist) {
      return res.status(404).json({ msg: "Data tidak ditemukan" });
    }

    const dataTerhapus = await Mahasiswa.destroy({
      where: {
        id: mahasiswaId,
      },
    });

    return res.status(200).json({ msg: "Data berhasil dihapus" });
  } catch (error) {
    return res.status(500).json({ msg: "Data gagal dihapus", error });
  }
};
