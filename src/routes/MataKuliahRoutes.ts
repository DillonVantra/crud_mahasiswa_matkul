import express from "express";
import {
  getMataKuliah,
  createMataKuliah,
  deleteMataKuliah,
  updateMataKuliah,
} from "../controllers/MataKuliahController";

const router = express.Router();

// Rute
router.get("/", getMataKuliah);
router.post("/", createMataKuliah);
router.put("/:id", updateMataKuliah);
router.delete("/:id", deleteMataKuliah);

export default router;
