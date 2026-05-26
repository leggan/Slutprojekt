import express from "express"
import { reviewsPage } from "../controllers/reviewsController.js"

const router = express.Router()

// publika omdömessidan
router.get("/reviews", reviewsPage)

export default router
