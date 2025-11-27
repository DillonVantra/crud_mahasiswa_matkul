import { Request, Response } from "express";
import { z } from "zod";

import Mahasiswa from "../models/Mahasiswa";
import MahasiswaMatkul from "../models/MahasiswaMatkul";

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
  try {
    const dataTervalidasi = MahasiswaCreateValidator.parse(req.body);

    const dataSegar = await Mahasiswa.create(dataTervalidasi);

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
      await MahasiswaMatkul.bulkCreate(mahasiswaMatkulPayload);
    }

    return res.status(200).json(dataSegar);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Format error Zod menjadi Array yang rapi
      const formattedError = error.issues.map((err) => {
        return err.message;
      });

      return res.status(400).json({ message: formattedError });
    }

    return res.status(500).json({
      msg: "Gagal bikin data",
      error,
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
