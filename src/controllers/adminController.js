import { eq, desc } from "drizzle-orm"
import { db } from "../db/index.js"
import {
    bookings,
    payments,
    services as servicesTable,
    categories,
    staff,
    users
} from "../db/schema.js"

export const adminDashboard = async (req, res) => {
    // admin ser typ allt
    const allBookings = await db
        .select({
            booking: bookings,
            serviceName: servicesTable.name,
            staffFirst: users.first_name,
            staffLast: users.last_name,
            payment: payments
        })
        .from(bookings)
        .leftJoin(servicesTable, eq(bookings.service_id, servicesTable.id))
        .leftJoin(staff, eq(bookings.staff_id, staff.id))
        .leftJoin(users, eq(staff.user_id, users.id))
        .leftJoin(payments, eq(payments.booking_id, bookings.id))
        .orderBy(desc(bookings.date))

    const allServices = await db.select().from(servicesTable)

    res.render("admin/dashboard", {
        allBookings,
        serviceCount: allServices.length,
        bookingCount: allBookings.length,
        success: req.query.success,
        error: req.query.error
    })
}

export const adminServicesPage = async (req, res) => {
    const allServices = await db
        .select({
            service: servicesTable,
            categoryName: categories.name
        })
        .from(servicesTable)
        .leftJoin(categories, eq(servicesTable.category_id, categories.id))

    const allCategories = await db.select().from(categories)

    res.render("admin/services", {
        allServices,
        allCategories,
        success: req.query.success,
        error: req.query.error
    })
}

export const createService = async (req, res) => {
    try {
        const { name, price, duration, category_id } = req.body

        if (!name || !price || !duration || !category_id) {
            return res.redirect("/admin/services?error=Alla+fält+krävs")
        }

        await db.insert(servicesTable).values({
            name,
            price: String(price),
            duration: Number(duration),
            category_id: Number(category_id)
        })

        return res.redirect("/admin/services?success=1")
    } catch (error) {
        console.error("createService error:", error)
        return res.redirect("/admin/services?error=Kunde+inte+skapa")
    }
}

export const updateService = async (req, res) => {
    try {
        const serviceId = Number(req.params.id)
        const { name, price, duration, category_id } = req.body

        if (!name || !price || !duration || !category_id) {
            return res.redirect("/admin/services?error=Alla+fält+krävs")
        }

        await db
            .update(servicesTable)
            .set({
                name,
                price: String(price),
                duration: Number(duration),
                category_id: Number(category_id),
                updated_at: new Date()
            })
            .where(eq(servicesTable.id, serviceId))

        return res.redirect("/admin/services?success=updated")
    } catch (error) {
        console.error("updateService error:", error)
        return res.redirect("/admin/services?error=Kunde+inte+uppdatera")
    }
}

export const deleteService = async (req, res) => {
    try {
        const serviceId = Number(req.params.id)

        await db.delete(servicesTable).where(eq(servicesTable.id, serviceId))

        return res.redirect("/admin/services?success=deleted")
    } catch (error) {
        console.error("deleteService error:", error)
        return res.redirect("/admin/services?error=Kunde+inte+radera")
    }
}

export const updateBookingStatus = async (req, res) => {
    try {
        const bookingId = Number(req.params.id)
        const { status } = req.body

        const allowed = ["pending", "confirmed", "cancelled"]
        if (!allowed.includes(status)) {
            return res.redirect("/admin?error=Ogiltig+status")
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

        return res.redirect("/admin?success=1")
    } catch (error) {
        console.error("admin updateBookingStatus error:", error)
        return res.redirect("/admin?error=Kunde+inte+uppdatera")
    }
}

export const markPaymentPaid = async (req, res) => {
    try {
        const paymentId = Number(req.params.id)

        await db
            .update(payments)
            .set({ status: "paid" })
            .where(eq(payments.id, paymentId))

        return res.redirect("/admin?success=paid")
    } catch (error) {
        console.error("markPaymentPaid error:", error)
        return res.redirect("/admin?error=Kunde+inte+uppdatera+betalning")
    }
}

export const createCategory = async (req, res) => {
    try {
        const { name } = req.body

        if (!name || name.trim() === "") {
            return res.redirect("/admin/services?error=Kategorinamn+krävs")
        }

        await db.insert(categories).values({ name: name.trim() })

        return res.redirect("/admin/services?success=category")
    } catch (error) {
        console.error("createCategory error:", error)
        return res.redirect("/admin/services?error=Kunde+inte+skapa+kategori")
    }
}
