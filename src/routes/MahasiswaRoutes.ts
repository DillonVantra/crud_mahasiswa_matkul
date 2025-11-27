import express from "express";
import {
  createMahasiswa,
  deleteMahasiswa,
  getMahasiswa,
  updateMahasiswa,
} from "../controllers/MahasiswaController";

const router = express.Router();

// Rute
router.get("/", getMahasiswa);
router.post("/", createMahasiswa);
router.put("/:id", updateMahasiswa);
router.delete("/:id", deleteMahasiswa);

export default router;
