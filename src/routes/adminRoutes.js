import express from "express"
import {
    adminDashboard,
    adminServicesPage,
    createService,
    updateService,
    deleteService,
    updateBookingStatus,
    markPaymentPaid,
    createCategory
} from "../controllers/adminController.js"
import { isAdmin } from "../middleware/authMiddleware.js"

const router = express.Router()

// admin grejer
router.get("/admin", isAdmin, adminDashboard)
router.get("/admin/services", isAdmin, adminServicesPage)
router.post("/admin/services", isAdmin, createService)
router.post("/admin/services/:id/update", isAdmin, updateService)
router.post("/admin/services/:id/delete", isAdmin, deleteService)
router.post("/admin/bookings/:id/status", isAdmin, updateBookingStatus)
router.post("/admin/payments/:id/paid", isAdmin, markPaymentPaid)
router.post("/admin/categories", isAdmin, createCategory)

export default router
