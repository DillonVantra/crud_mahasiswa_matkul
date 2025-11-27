import { Request, Response } from "express";
import { z } from "zod";
import sequelize from "../config/database";

import MataKuliah from "../models/MataKuliah";

export const getMataKuliah = async (req: Request, res: Response) => {
  try {
    const data = await MataKuliah.findAll();
    return res.json(data);
  } catch (error) {
    return res.status(500).json({ message: "Gagal ambil data: ", error });
  }
};

// Validator supaya data gak jelas ketauan asem
// Validator ini bakal dipake di operasi create dan update
const MataKuliahSchema = z.object({
  mataKuliah: z.string("mataKuliah nilainya harus string!"),
  sks: z
    .number()
    .max(9, "sks nilainya harus integer dan tidak boleh lebih dari 9"),
  hari: z.literal(
    ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"],
    "'hari' nilainya harus string, tidak typo, dan lowercase"
  ),
  jamMulai: z.iso.time('Contoh yang betul: "00:00"'),
  jamSelesai: z.iso.time('Contoh yang betul: "00:00"'),
});

// Kedua variabel dibawah dibuat karena operasi create itu strict dan operasi update itu tidak strict
const MataKuliahCreateValidator = MataKuliahSchema;
// Partial() bisa berfungsi supay4 user cuma ngirim yang berubah dan bukan semua data cuy
// Jadi bakal ada data undefined yang masuk
const MataKuliahUpdateValidator = MataKuliahSchema.partial();

export const createMataKuliah = async (req: Request, res: Response) => {
  try {
    const dataTervalidasi = MataKuliahCreateValidator.parse(req.body);

    const data = await MataKuliah.create(dataTervalidasi);
    return res.status(200).json(data);
  } catch (error) {
    // Cek apakah ini error dari Zod
    if (error instanceof z.ZodError) {
      // Format error Zod menjadi Array yang rapi
      const formattedError = error.issues.map((err) => {
        // path: err.path[0],
        return err.message;
      });

      return res.status(400).json({ message: formattedError });
    }

    console.error(error);
    return res.status(500).json({ message: "Gagal bikin data: ", error });
  }
};

export const updateMataKuliah = async (req: Request, res: Response) => {
  try {
    const mataKuliahId = parseInt(req.params.id);
    const dataTervalidasi = MataKuliahUpdateValidator.parse(req.body);

    // Apakah data dengan id tersebut ada?
    const isDataExist = await MataKuliah.findByPk(mataKuliahId);

    // Jika tidak ada, maka return 404
    if (!isDataExist) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }

    const [jumlahUpdate] = await MataKuliah.update(dataTervalidasi, {
      where: {
        id: mataKuliahId,
      },
    });

    // Cek apakah update berhasil cihuy
    if (jumlahUpdate === 0) {
      return res
        .status(200)
        .json({ message: "Data sama, tidak ada perubahan" });
    }

    const dataSegar = await MataKuliah.findByPk(mataKuliahId);

    return res
      .status(200)
      .json({ msg: "Data berhasil diperbarui", data: dataSegar });
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Format error Zod menjadi Array yang rapi
      const formattedError = error.issues.map((err) => {
        return err.message;
      });

      return res.status(400).json({ message: formattedError });
    }

    return res.status(500).json({ message: "Gagal ubah data: ", error });
  }
};

export const deleteMataKuliah = async (req: Request, res: Response) => {
  try {
    const mataKuliahId = parseInt(req.params.id);

    // Apakah data dengan id tersebut ada?
    const isDataExist = await MataKuliah.findOne({
      where: {
        id: mataKuliahId,
      },
    });

    // Jika tidak ada, maka return 404
    if (!isDataExist) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }

    await MataKuliah.destroy({
      where: {
        id: mataKuliahId,
      },
    });

    return res.status(200).json({ msg: "Hapus data berhasil" });
  } catch (error) {
    return res.status(500).json({ message: "Gagal hapus data: ", error });
  }
};
