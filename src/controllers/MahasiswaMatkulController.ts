import { Request, Response } from "express";

import MahasiswaMatkul from "../models/MahasiswaMatkul";

export const getMahasiswaMatkul = async (req: Request, res: Response) => {
  try {
    const data = await MahasiswaMatkul.findAll();

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ msg: "Gagal ambil data", error });
  }
};
