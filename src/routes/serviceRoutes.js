import express from "express";
import { servicesPage } from "../controllers/servicesController.js";

const router = express.Router();

// lista alla tjänster
router.get('/services', servicesPage)

export default router;