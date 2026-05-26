
import express from "express";
import {bookingPage, createBooking, getAvailableTimes} from "../controllers/bookingController.js";

const router = express.Router();

// allt som har med bokning att göra
router.get("/book", bookingPage)
router.post("/book", createBooking)
router.get("/available-times", getAvailableTimes)

export default router;
