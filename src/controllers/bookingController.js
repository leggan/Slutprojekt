import { availability, bookings, payments, services as servicesTable, staff, users } from "../db/schema.js"
import { db } from "../db/index.js"
import { eq, and, ne } from "drizzle-orm"
import { timeToMinutes, minutesToTime, timesOverlap } from "../utils/time.js"

export const createBooking = async (req, res) => {
    try {
        const { service_id, staff_id, date, start_time, guest_name, guest_email, guest_phone } = req.body

        // kollar att man fyllt i det viktigaste
        if (!service_id || !staff_id || !date || !start_time) {
            const redirectTo = req.user ? "/book?error=Alla+fält+måste+fyllas+i" : "/book?error=Alla+fält+måste+fyllas+i"
            return res.redirect(redirectTo)
        }

        // gäst måste skriva kontaktupgifter
        if (!req.user && (!guest_name || !guest_email || !guest_phone)) {
            return res.redirect("/book?error=Fyll+i+kontaktuppgifter")
        }

        const findService = await db
            .select()
            .from(servicesTable)
            .where(eq(servicesTable.id, Number(service_id)))

        if (findService.length === 0) {
            return res.redirect("/book?error=Tjänsten+hittades+inte")
        }

        const duration = findService[0].duration
        const startMinutes = timeToMinutes(start_time)
        const endMinutes = startMinutes + duration
        const end_time = minutesToTime(endMinutes)

        // kollar så ingen annan redan bokat samma tid typ
        const existingBookings = await db
            .select()
            .from(bookings)
            .where(
                and(
                    eq(bookings.staff_id, Number(staff_id)),
                    eq(bookings.date, date),
                    ne(bookings.status, "cancelled")
                )
            )

        for (const booking of existingBookings) {
            const bookingStart = timeToMinutes(booking.start_time)
            const bookingEnd = timeToMinutes(booking.end_time)

            if (timesOverlap(startMinutes, endMinutes, bookingStart, bookingEnd)) {
                return res.redirect("/book?error=Tiden+är+redan+bokad")
            }
        }

        const bookingValues = {
            service_id: Number(service_id),
            staff_id: Number(staff_id),
            date,
            start_time,
            end_time,
            status: "pending"
        }

        let newBooking

        if (req.user) {
            [newBooking] = await db.insert(bookings).values({
                ...bookingValues,
                user_id: req.user.id
            }).returning()
        } else {
            [newBooking] = await db.insert(bookings).values({
                ...bookingValues,
                guest_name,
                guest_email,
                guest_phone
            }).returning()
        }

        // skapar betalning direkt när man bokar
        await db.insert(payments).values({
            booking_id: newBooking.id,
            amount: findService[0].price,
            status: "pending"
        })

        if (req.user) {
            return res.redirect("/profile?success=1")
        }

        return res.redirect("/book?success=1")

    } catch (error) {
        console.error("createBooking error:", error)
        return res.redirect("/book?error=Något+gick+fel.+Försök+igen.")
    }
}

export const bookingPage = async (req, res) => {
    const services = await db.select().from(servicesTable)

    // kopplar ihop tabeller så vi får frisörens namn i listan
    const staffs = await db
        .select()
        .from(staff)
        .innerJoin(users, eq(staff.user_id, users.id))

    res.render("book", {
        services,
        staffs,
        user: req.user,
        success: req.query.success,
        error: req.query.error,
        selectedService: req.query.service || ""
    })
}

export const getAvailableTimes = async (req, res) => {
    const { service_id, staff_id, date } = req.query

    const findTimes = await db
        .select()
        .from(availability)
        .where(and(eq(availability.staff_id, Number(staff_id)), eq(availability.date, date)))

    const findBusyTimes = await db
        .select()
        .from(bookings)
        .where(
            and(
                eq(bookings.staff_id, Number(staff_id)),
                eq(bookings.date, date),
                ne(bookings.status, "cancelled")
            )
        )

    const findService = await db
        .select()
        .from(servicesTable)
        .where(eq(servicesTable.id, Number(service_id)))

    if (findTimes.length < 1) {
        return res.json({ message: "Fanns inga tider" })
    }

    if (findService.length < 1) {
        return res.json({ message: "Tjänsten hittades inte" })
    }

    const duration = findService[0].duration
    const startMinutes = timeToMinutes(findTimes[0].start_time)
    const endMinutes = timeToMinutes(findTimes[0].end_time)

    let currentMinutes = startMinutes
    const availableSlots = []

    // loopar igenom och hittar luckor som e lediga
    while (currentMinutes + duration <= endMinutes) {
        let isBusy = false
        const slotEnd = currentMinutes + duration

        for (const booking of findBusyTimes) {
            const bookingStart = timeToMinutes(booking.start_time)
            const bookingEnd = timeToMinutes(booking.end_time)

            if (timesOverlap(currentMinutes, slotEnd, bookingStart, bookingEnd)) {
                isBusy = true
                break
            }
        }

        if (!isBusy) {
            availableSlots.push(minutesToTime(currentMinutes))
        }

        currentMinutes += duration
    }

    return res.json(availableSlots)
}
