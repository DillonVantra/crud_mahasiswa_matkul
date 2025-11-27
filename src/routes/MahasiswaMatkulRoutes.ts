import express from "express";
import { getMahasiswaMatkul } from "../controllers/MahasiswaMatkulController";

const router = express.Router();

// Rute
router.get("/", getMahasiswaMatkul);

export default router;
