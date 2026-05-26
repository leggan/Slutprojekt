import { eq, and, ne } from "drizzle-orm"
import { db } from "../db/index.js"
import { bookings, services as servicesTable, reviews, payments } from "../db/schema.js"
import { todayString } from "../utils/time.js"

export const profilePage = async (req, res) => {
    const { id } = req.user

    // hämtar allt om kundens bokningar på en gång
    const userBookings = await db
        .select({
            booking: bookings,
            serviceName: servicesTable.name,
            payment: payments,
            review: reviews
        })
        .from(bookings)
        .leftJoin(servicesTable, eq(bookings.service_id, servicesTable.id))
        .leftJoin(payments, eq(payments.booking_id, bookings.id))
        .leftJoin(reviews, eq(reviews.booking_id, bookings.id))
        .where(eq(bookings.user_id, id))

    const today = todayString()

    const upcoming = userBookings.filter(
        (b) => b.booking.date >= today && b.booking.status !== "cancelled"
    )
    const past = userBookings.filter(
        (b) => b.booking.date < today || b.booking.status === "cancelled"
    )

    // dom man kan skriva omdöme på
    const reviewable = userBookings.filter(
        (b) =>
            b.booking.date < today &&
            b.booking.status !== "cancelled" &&
            !b.review
    )

    res.render("profile", {
        user: req.user,
        upcoming,
        past,
        reviewable,
        success: req.query.success,
        error: req.query.error
    })
}

export const cancelBooking = async (req, res) => {
    try {
        const bookingId = Number(req.params.id)

        const found = await db
            .select()
            .from(bookings)
            .where(
                and(
                    eq(bookings.id, bookingId),
                    eq(bookings.user_id, req.user.id),
                    ne(bookings.status, "cancelled")
                )
            )

        if (found.length === 0) {
            return res.redirect("/profile?error=Bokningen+hittades+inte")
        }

        await db
            .update(bookings)
            .set({ status: "cancelled", updated_at: new Date() })
            .where(eq(bookings.id, bookingId))

        // betalningen också bort typ
        await db
            .update(payments)
            .set({ status: "cancelled" })
            .where(eq(payments.booking_id, bookingId))

        return res.redirect("/profile?success=cancelled")
    } catch (error) {
        console.error("cancelBooking error:", error)
        return res.redirect("/profile?error=Kunde+inte+avboka")
    }
}

export const createReview = async (req, res) => {
    try {
        const bookingId = Number(req.params.id)
        const { rating, comment_text } = req.body
        const ratingNum = Number(rating)

        if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
            return res.redirect("/profile?error=Betyg+måste+vara+1–5")
        }

        const found = await db
            .select()
            .from(bookings)
            .where(
                and(
                    eq(bookings.id, bookingId),
                    eq(bookings.user_id, req.user.id),
                    ne(bookings.status, "cancelled")
                )
            )

        if (found.length === 0) {
            return res.redirect("/profile?error=Bokningen+hittades+inte")
        }

        const booking = found[0]
        const today = todayString()

        if (booking.date >= today) {
            return res.redirect("/profile?error=Du+kan+bara+recensera+efter+besöket")
        }

        const existingReview = await db
            .select()
            .from(reviews)
            .where(eq(reviews.booking_id, bookingId))

        if (existingReview.length > 0) {
            return res.redirect("/profile?error=Du+har+redan+recenserat")
        }

        await db.insert(reviews).values({
            user_id: req.user.id,
            service_id: booking.service_id,
            booking_id: bookingId,
            rating: ratingNum,
            comment_text: comment_text || null
        })

        return res.redirect("/profile?success=review")
    } catch (error) {
        console.error("createReview error:", error)
        return res.redirect("/profile?error=Kunde+inte+spara+omdöme")
    }
}
