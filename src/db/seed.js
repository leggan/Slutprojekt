import "dotenv/config";

import { db } from "./index.js";
import bcrypt from 'bcryptjs'

import {
    users,
    staff,
    categories,
    services,
    availability,
    bookings,
    payments,
    reviews
} from "./schema.js";

// fyller databasen med testgrejer
async function seed() {

    try {

        console.log("Seeding database...");

        const insertedCategories = await db
            .insert(categories)
            .values([
                { name: "Herrklippning" },
                { name: "Damklippning" },
                { name: "Skäggtrimning" }
            ])
            .returning();

        console.log("Categories added");

        const insertedUsers = await db
            .insert(users)
            .values([
                {
                    first_name: "Admin",
                    last_name: "User",
                    email: "admin@test.com",
                    phone_number: "0700000000",
                    password: await bcrypt.hash("admin123", 10),
                    role: "admin"
                },
                {
                    first_name: "Ahmed",
                    last_name: "Barber",
                    email: "ahmed@test.com",
                    phone_number: "0701111111",
                    password: await bcrypt.hash("staff123", 10),
                    role: "staff"
                },
                {
                    first_name: "Sara",
                    last_name: "Hair",
                    email: "sara@test.com",
                    phone_number: "0702222222",
                    password: await bcrypt.hash("staff123", 10),
                    role: "staff"
                },
                {
                    first_name: "Kund",
                    last_name: "Testsson",
                    email: "kund@test.com",
                    phone_number: "0703333333",
                    password: await bcrypt.hash("kund123", 10),
                    role: "customer"
                }
            ])
            .returning();

        console.log("Users added");

        const insertedStaff = await db.insert(staff).values([
            {
                user_id: insertedUsers[1].id,
                specialty: "Fade specialist",
                bio: "Erfaren barberare"
            },
            {
                user_id: insertedUsers[2].id,
                specialty: "Hair styling",
                bio: "Specialist på damklippning"
            }
        ]).returning();

        console.log("Staff added");

        const insertedServices = await db.insert(services).values([
            {
                name: "Fade",
                price: "250.00",
                duration: 30,
                category_id: insertedCategories[0].id
            },
            {
                name: "Skin Fade",
                price: "300.00",
                duration: 45,
                category_id: insertedCategories[0].id
            },
            {
                name: "Damklippning",
                price: "450.00",
                duration: 60,
                category_id: insertedCategories[1].id
            },
            {
                name: "Skäggtrimning",
                price: "150.00",
                duration: 20,
                category_id: insertedCategories[2].id
            }
        ]).returning();

        console.log("Services added");

        // lägger in tider en vecka framåt så man kan boka direkt
        const availabilitySlots = []
        const today = new Date()

        for (let day = 0; day < 7; day++) {
            const d = new Date(today)
            d.setDate(d.getDate() + day)
            const dateStr = d.toISOString().split("T")[0]

            for (const staffMember of insertedStaff) {
                availabilitySlots.push({
                    staff_id: staffMember.id,
                    date: dateStr,
                    start_time: "09:00",
                    end_time: "17:00",
                    is_available: true
                })
            }
        }

        await db.insert(availability).values(availabilitySlots)

        console.log("Availability added");

        // fejk bokning från igår så omdömen och betalning finns med
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayStr = yesterday.toISOString().split("T")[0]

        const [sampleBooking] = await db.insert(bookings).values({
            user_id: insertedUsers[3].id,
            service_id: insertedServices[0].id,
            staff_id: insertedStaff[0].id,
            date: yesterdayStr,
            start_time: "10:00",
            end_time: "10:30",
            status: "confirmed"
        }).returning()

        await db.insert(payments).values({
            booking_id: sampleBooking.id,
            amount: insertedServices[0].price,
            status: "paid"
        })

        await db.insert(reviews).values({
            user_id: insertedUsers[3].id,
            service_id: insertedServices[0].id,
            booking_id: sampleBooking.id,
            rating: 5,
            comment_text: "Fantastisk fade, rekommenderas!"
        })

        console.log("Sample booking, payment and review added");
        console.log("✅ Database seeded!");
        console.log("");
        console.log("Testkonton:");
        console.log("  Admin:    admin@test.com / admin123");
        console.log("  Personal: ahmed@test.com / staff123");
        console.log("  Kund:     kund@test.com / kund123");

        process.exit(0);

    } catch (error) {

        console.error("❌ Seed failed");
        console.error(error);

        process.exit(1);

    }
}

seed();
