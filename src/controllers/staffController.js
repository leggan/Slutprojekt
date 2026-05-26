import { eq, and, desc } from "drizzle-orm"
import { db } from "../db/index.js"
import { availability, bookings, payments, services as servicesTable, staff, users } from "../db/schema.js"
import { todayString } from "../utils/time.js"

// hittar vilken frisör man e kopplad till
async function getStaffByUserId(userId) {
    const result = await db
        .select()
        .from(staff)
        .where(eq(staff.user_id, userId))

    return result[0] || null
}

export const staffDashboard = async (req, res) => {
    const staffMember = await getStaffByUserId(req.user.id)

    if (!staffMember) {
        return res.redirect("/?error=Ingen+personalprofil+hittades")
    }

    const staffBookings = await db
        .select({
            booking: bookings,
            serviceName: servicesTable.name,
            customerFirst: users.first_name,
            customerLast: users.last_name,
            payment: payments
        })
        .from(bookings)
        .leftJoin(servicesTable, eq(bookings.service_id, servicesTable.id))
        .leftJoin(users, eq(bookings.user_id, users.id))
        .leftJoin(payments, eq(payments.booking_id, bookings.id))
        .where(eq(bookings.staff_id, staffMember.id))
        .orderBy(desc(bookings.date))

    const today = todayString()
    const upcoming = staffBookings.filter(
        (b) => b.booking.date >= today && b.booking.status !== "cancelled"
    )

    res.render("staff/dashboard", {
        staffMember,
        upcoming,
        allBookings: staffBookings,
        success: req.query.success,
        error: req.query.error
    })
}

export const availabilityPage = async (req, res) => {
    const staffMember = await getStaffByUserId(req.user.id)

    if (!staffMember) {
        return res.redirect("/?error=Ingen+personalprofil+hittades")
    }

    const slots = await db
        .select()
        .from(availability)
        .where(eq(availability.staff_id, staffMember.id))
        .orderBy(desc(availability.date))

    res.render("staff/availability", {
        staffMember,
        slots,
        success: req.query.success,
        error: req.query.error
    })
}

export const addAvailability = async (req, res) => {
    try {
        const staffMember = await getStaffByUserId(req.user.id)

        if (!staffMember) {
            return res.redirect("/staff/availability?error=Ingen+personalprofil")
        }

        const { date, start_time, end_time } = req.body

        if (!date || !start_time || !end_time) {
            return res.redirect("/staff/availability?error=Alla+fält+krävs")
        }

        if (start_time >= end_time) {
            return res.redirect("/staff/availability?error=Sluttid+måste+vara+efter+starttid")
        }

        await db.insert(availability).values({
            staff_id: staffMember.id,
            date,
            start_time,
            end_time,
            is_available: true
        })

        return res.redirect("/staff/availability?success=1")
    } catch (error) {
        console.error("addAvailability error:", error)
        return res.redirect("/staff/availability?error=Kunde+inte+spara")
    }
}

export const deleteAvailability = async (req, res) => {
    try {
        const staffMember = await getStaffByUserId(req.user.id)
        const slotId = Number(req.params.id)

        if (!staffMember) {
            return res.redirect("/staff/availability?error=Ingen+behörighet")
        }

        await db
            .delete(availability)
            .where(
                and(
                    eq(availability.id, slotId),
                    eq(availability.staff_id, staffMember.id)
                )
            )

        return res.redirect("/staff/availability?success=deleted")
    } catch (error) {
        console.error("deleteAvailability error:", error)
        return res.redirect("/staff/availability?error=Kunde+inte+radera")
    }
}

export const updateBookingStatus = async (req, res) => {
    try {
        const staffMember = await getStaffByUserId(req.user.id)

        if (!staffMember) {
            return res.redirect("/staff?error=Ingen+personalprofil")
        }

        const bookingId = Number(req.params.id)
        const { status } = req.body

        const allowed = ["pending", "confirmed", "cancelled"]
        if (!allowed.includes(status)) {
            return res.redirect("/staff?error=Ogiltig+status")
        }

        const found = await db
            .select()
            .from(bookings)
            .where(
                and(
                    eq(bookings.id, bookingId),
                    eq(bookings.staff_id, staffMember.id)
                )
            )

        if (found.length === 0) {
            return res.redirect("/staff?error=Bokningen+hittades+inte")
        }

        await db
            .update(bookings)
            .set({ status, updated_at: new Date() })
            .where(eq(bookings.id, bookingId))

        if (status === "cancelled") {
            await db
                .update(payments)
                .set({ status: "cancelled" })
                .where(eq(payments.booking_id, bookingId))
        }

        return res.redirect("/staff?success=1")
    } catch (error) {
        console.error("updateBookingStatus error:", error)
        return res.redirect("/staff?error=Kunde+inte+uppdatera")
    }
}

export const markPaymentPaid = async (req, res) => {
    try {
        const staffMember = await getStaffByUserId(req.user.id)

        if (!staffMember) {
            return res.redirect("/staff?error=Ingen+personalprofil")
        }

        const paymentId = Number(req.params.id)

        const found = await db
            .select({ payment: payments, booking: bookings })
            .from(payments)
            .innerJoin(bookings, eq(payments.booking_id, bookings.id))
            .where(eq(payments.id, paymentId))

        // får bara markera egna bokningars betalning
        if (found.length === 0 || found[0].booking.staff_id !== staffMember.id) {
            return res.redirect("/staff?error=Betalningen+hittades+inte")
        }

        await db
            .update(payments)
            .set({ status: "paid" })
            .where(eq(payments.id, paymentId))

        return res.redirect("/staff?success=paid")
    } catch (error) {
        console.error("markPaymentPaid error:", error)
        return res.redirect("/staff?error=Kunde+inte+uppdatera+betalning")
    }
}
