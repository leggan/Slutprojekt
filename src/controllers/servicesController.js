import { eq } from "drizzle-orm"
import { db } from "../db/index.js"
import { services, categories, reviews } from "../db/schema.js"

export const servicesPage = async (req, res) => {
    const allServices = await db
        .select({
            service: services,
            categoryName: categories.name
        })
        .from(services)
        .leftJoin(categories, eq(services.category_id, categories.id))

    const allReviews = await db.select().from(reviews)

    // räknar ut snittbetyg per tjenst (lite enkelt gjort)
    const ratingByService = {}
    for (const review of allReviews) {
        if (!ratingByService[review.service_id]) {
            ratingByService[review.service_id] = { total: 0, count: 0 }
        }
        ratingByService[review.service_id].total += review.rating
        ratingByService[review.service_id].count += 1
    }

    const servicesWithRating = allServices.map((item) => {
        const stats = ratingByService[item.service.id]
        const avgRating = stats
            ? (stats.total / stats.count).toFixed(1)
            : null
        const reviewCount = stats ? stats.count : 0

        return { ...item, avgRating, reviewCount }
    })

    res.render("services", { allServices: servicesWithRating })
}
