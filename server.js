import express from 'express'
import 'dotenv/config'
import { db } from './src/db/index.js'
import {sql } from 'drizzle-orm'

import authRoutes from "./src/routes/authRoutes.js";
import homeRoutes from "./src/routes/homeRoutes.js"
import userRoutes from './src/routes/userRoutes.js'
import serviceRoutes from './src/routes/serviceRoutes.js'
import bookingRoutes from './src/routes/bookingRoutes.js'
import staffRoutes from './src/routes/staffRoutes.js'
import adminRoutes from './src/routes/adminRoutes.js'
import reviewRoutes from './src/routes/reviewRoutes.js'

import session from "express-session";
import passport from './src/config/passport.js'

// typ viktigt att dessa finns annars funkar inget
if (!process.env.SESSION_SECRET) {
    console.error("SESSION_SECRET saknas i .env")
    process.exit(1)
}

if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL saknas i .env")
    process.exit(1)
}

const app = express()

// mallar för html sidorna
app.set("view engine", "ejs")
app.set("views", "./src/views")
app.use(express.static("./src/public"))

app.use(express.urlencoded({extended:true}))
app.use(express.json())

// session så man förblir inloggad
app.use(session({
    secret: process.env.SESSION_SECRET, 
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000*60*60*24 // en dag typ
    }
}))

app.use(passport.initialize())
app.use(passport.session())

// så alla vyer kan se vem som e inloggad
app.use((req, res, next) => {
    res.locals.user = req.user || null
    res.locals.error = req.query.error || null
    next()
})

// alla sidkopplingar
app.use("/", authRoutes);
app.use("/", homeRoutes)
app.use('/', userRoutes)
app.use('/', serviceRoutes)
app.use('/', bookingRoutes)
app.use('/', staffRoutes)
app.use('/', adminRoutes)
app.use('/', reviewRoutes)

app.listen(process.env.SERVER_PORT, async () => {
    console.log("App is running on port:", process.env.SERVER_PORT)
    try {
        // kollar att db e levande
        await db.execute(sql`SELECT 1`);

        console.log("DB Connected")
    } catch (error) {
        console.log("DB Connection Failed")
        console.log(error)
    }
})
