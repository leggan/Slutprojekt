
import express from "express";
import {homePage} from "../controllers/homeController.js";

const router = express.Router();

// startsida
router.get("/", homePage)

export default router;