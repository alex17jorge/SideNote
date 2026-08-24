import express from "express"
import cors from "cors"
import session from "express-session"
import connectPgSimple from "connect-pg-simple"
import {pool} from "./db.js"
import { passport, requireAuth } from "./auth.js"

import booksRouter from "./routes/books.js"
import annotationsRouter from "./routes/annotations.js"
import authRouter from "./routes/auth.js"

const app = express()
const port = process.env.PORT || 3000

app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        credentials: true,
    })
)

app.use(express.json())

const PgSession = connectPgSimple(session)
app.use(session({
    store: new PgSession({
        pool,
        createTableIfMissing: true,
    }),
    secret: process.env.SESSION_SECRET || "development-only-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 1000 * 60 * 60 * 24 * 7,
    },
}))

app.use(passport.initialize())
app.use(passport.session())

app.use("/api/auth", authRouter)
app.use("/api/books", requireAuth, booksRouter)
app.use("/api/books/:bookId/annotations", requireAuth, annotationsRouter)

app.get("/api/health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW() AS database_time")

        res.json({
            message: "SideNote API is running",
            databaseTime: result.rows[0].database_time,
        })
    } catch(error) {
        console.error(error)

        res.status(500).json({
            message: "Could not connect to PostgreSQL"
        })
    }
})

app.use((error, req, res, next) => {
    console.error(error)

    if (res.headersSent) {
        return next(error)
    }

    res.status(500).json({
        message: "The server could not complete the request",
    })
})

app.listen(port, () => {
    console.log(`SideNote API running at http://localhost:${port}`)
})
