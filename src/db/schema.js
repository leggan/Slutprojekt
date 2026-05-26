import { pgTable, decimal, integer, serial, varchar, timestamp, text, date, time, boolean } from 'drizzle-orm/pg-core'

// alla som kan logga in
export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    first_name: varchar('first_name').notNull(),
    last_name: varchar('last_name').notNull(),
    email: varchar("email").unique().notNull(),
    phone_number: varchar("phone_number").notNull(),
    role: varchar("role").default("customer").notNull(),
    password: varchar("password").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

// frisörerna kopplade till användare
export const staff = pgTable('staff', {
    id: serial('id').primaryKey(),
    user_id: integer('user_id').references(() => users.id).unique().notNull(),
    specialty: varchar('specialty').notNull(),
    bio: text('bio'),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

// t.ex herrklippning dam osv
export const categories = pgTable('categories', {
    id: serial('id').primaryKey(),
    name: varchar("name").notNull(),
    created_at: timestamp("created_at").defaultNow()
})

export const services = pgTable('services', {
    id: serial('id').primaryKey(),
    name: varchar('name').notNull(),
    price: decimal("price").notNull(),
    duration: integer("duration").notNull(),
    category_id: integer("category_id").references(() => categories.id).notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

export const bookings = pgTable('bookings', {
    id: serial('id').primaryKey(),
    user_id: integer("user_id").references(() => users.id),
    service_id: integer("service_id").references(() => services.id).notNull(),
    staff_id: integer("staff_id").references(() => staff.id).notNull(),
    guest_name: varchar('guest_name'),
    guest_email: varchar("guest_email"),
    guest_phone: varchar("guest_phone"),
    date: date("date").notNull(),
    start_time: time("start_time").notNull(),
    end_time: time("end_time").notNull(),
    status: varchar("status").default("pending").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

// när personalen kan jobba
export const availability = pgTable('availability', {
    id: serial('id').primaryKey(),
    staff_id: integer("staff_id").references(() => staff.id).notNull(),
    date: date("date").notNull(),
    start_time: time("start_time").notNull(),
    end_time: time("end_time").notNull(),
    is_available: boolean("is_available").default(true),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

// kundomdömen efter besök
export const reviews = pgTable('reviews', {
    id: serial('id').primaryKey(),
    user_id: integer("user_id").references(() => users.id).notNull(),
    service_id: integer("service_id").references(() => services.id).notNull(),
    booking_id: integer("booking_id").references(() => bookings.id).unique().notNull(),
    comment_text: text("comment_text"),
    rating: integer("rating").notNull(),
    created_at: timestamp("created_at").defaultNow(),
    updated_at: timestamp("updated_at").defaultNow()
})

// betalning kopplad till bokning
export const payments = pgTable('payments', {
    id: serial('id').primaryKey(),
    booking_id: integer("booking_id").references(() => bookings.id).notNull(),
    amount: decimal("amount").notNull(),
    status: varchar("status").default("pending").notNull(),
    created_at: timestamp("created_at").defaultNow()
})
