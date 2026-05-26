import { eq, desc } from "drizzle-orm"
import { db } from "../db/index.js"
import { reviews, services as servicesTable, users } from "../db/schema.js"

// alla omdömen som alla kan läsa
export const reviewsPage = async (req, res) => {
    const allReviews = await db
        .select({
            review: reviews,
            serviceName: servicesTable.name,
            firstName: users.first_name,
            lastName: users.last_name
        })
        .from(reviews)
        .leftJoin(servicesTable, eq(reviews.service_id, servicesTable.id))
        .leftJoin(users, eq(reviews.user_id, users.id))
        .orderBy(desc(reviews.created_at))

    res.render("reviews", { allReviews })
}
