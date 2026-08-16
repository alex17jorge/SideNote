import express from "express"
import cors from "cors"
import {pool} from "./db.js"

import booksRouter from "./routes/books.js"
import annotationsRouter from "./routes/annotations.js"

const app = express()
const port = process.env.PORT || 3000

app.use(
    cors({
        origin: process.env.CLIENT_URL || "http://localhost:5173",
    })
)

app.use(express.json())

app.use("/api/books", booksRouter)
app.use("/api/books/:bookId/annotations", annotationsRouter)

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

app.listen(port, () => {
    console.log(`SideNote API running at http://localhost:${port}`)
})
