import { Router } from "express";
import { pool } from "../db.js";

const router = Router()

router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                title,
                author,
                current_page AS "currentPage",
                total_pages AS "totalPages",
                rating::float AS rating,
                status
            FROM books
            ORDER BY id
        `)

        res.json(result.rows)

    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: "Could not retrieve books"
        })
    }
})

const allowedStatuses = new Set([
    "reading",
    "completed",
    "planned"
])

router.post("/", async (req, res) => {
    const {
        title, 
        author,
        currentPage = 0,
        totalPages,
        rating = null,
        status = "reading",
    } = req.body

    const currentPageNumber = Number(currentPage)
    const totalPagesNumber = Number(totalPages)

    const ratingNumber = 
        rating === null || rating === undefined || rating === ""
            ? null
            : Number(rating)

    if (!title?.trim() || !author?.trim()) {
        return res.status(400).json({
            message: "Title and author are required",
        })
    }

    if (
        !Number.isInteger(totalPagesNumber) ||
        totalPagesNumber <= 0
    ) {
        return res.status(400).json({
            message: "Total pages must be a positive integer",
        })
    }

    if (
        !Number.isInteger(currentPageNumber) ||
            currentPageNumber < 0 ||
            currentPageNumber > totalPagesNumber
    ) {
        return res.status(400).json({
            message: "Current page must be between 0 and total pages",
        })
    }

    if (
        ratingNumber !== null &&
        (
            !Number.isFinite(ratingNumber) ||
            ratingNumber < 0 ||
            ratingNumber > 10
        )
    ) {
        return res.status(400).json({
            message: "Rating must be between 0 and 10",
        })
    }

    if (!allowedStatuses.has(status)) {
        return res.status(400).json({
            message: "Invalid book status",
        })
    }

    try {
        const result = await pool.query(
        `
            INSERT INTO books (
            title,
            author,
            current_page,
            total_pages,
            rating,
            status
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING
            id,
            title,
            author,
            current_page AS "currentPage",
            total_pages AS "totalPages",
            rating::float AS rating,
            status
        `,
        [
            title.trim(),
            author.trim(),
            currentPageNumber,
            totalPagesNumber,
            ratingNumber,
            status,
        ]
    )

    res.status(201).json(result.rows[0])
  } catch (error) {
        console.error(error)

        if (error.code === "23514" || error.code === "23502") {
            return res.status(400).json({
                message: "Invalid book data",
            })
        }

        res.status(500).json({
        message: "Could not create book",
        })
    }
})

export default router