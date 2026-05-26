import express from "express"
import {
    staffDashboard,
    availabilityPage,
    addAvailability,
    deleteAvailability,
    updateBookingStatus,
    markPaymentPaid
} from "../controllers/staffController.js"
import { isStaff } from "../middleware/authMiddleware.js"

const router = express.Router()

// personalens sidor
router.get("/staff", isStaff, staffDashboard)
router.get("/staff/availability", isStaff, availabilityPage)
router.post("/staff/availability", isStaff, addAvailability)
router.post("/staff/availability/:id/delete", isStaff, deleteAvailability)
router.post("/staff/bookings/:id/status", isStaff, updateBookingStatus)
router.post("/staff/payments/:id/paid", isStaff, markPaymentPaid)

export default router
