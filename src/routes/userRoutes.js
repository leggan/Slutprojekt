import express from "express"
import { profilePage, cancelBooking, createReview } from "../controllers/profileController.js"
import { isAuthenticated } from "../middleware/authMiddleware.js"

const router = express.Router()

// profil avboka recensera
router.get("/profile", isAuthenticated, profilePage)
router.post("/bookings/:id/cancel", isAuthenticated, cancelBooking)
router.post("/bookings/:id/review", isAuthenticated, createReview)

export default router
