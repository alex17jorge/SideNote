import { Router } from "express";
import { pool } from "../db.js";

const router = Router()

//get all books from the database
router.get("/", async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                id,
                title,
                author,
                rating::float AS rating,
                status,
                cover_id AS "coverId"
            FROM books
            WHERE user_id = $1
            ORDER BY id
        `, [req.user.id])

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

//create new book
router.post("/", async (req, res) => {
    const {
        title,
        author,
        rating = null,
        status = "reading",
        coverId = null,
    } = req.body

    const coverIdNumber = coverId === null || coverId === undefined || coverId === "" ? null :Number(coverId)
    if (
        coverIdNumber !== null &&
        (
            !Number.isInteger(coverIdNumber) ||
            coverIdNumber <= 0
        )
    ) {
        return res.status(400).json({
            message: "Invalid cover ID",
        })
    }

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
        ratingNumber !== null &&
        (
            !Number.isFinite(ratingNumber) ||
            ratingNumber < 0 ||
            ratingNumber > 5
        )
    ) {
        return res.status(400).json({
            message: "Rating must be between 0 and 5",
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
            rating,
            status,
            cover_id,
            user_id
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING
            id,
            title,
            author,
            rating::float AS rating,
            status,
            cover_id AS "coverId"
        `,
        [
            title.trim(),
            author.trim(),
            ratingNumber,
            status,
            coverIdNumber,
            req.user.id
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

//delete selected books
router.delete("/", async (req, res) => {
    const { ids } = req.body

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
            message: "Select at least one book to delete",
        })
    }

    //converts ids into numbers and remove duplicates
    const bookIds = [...new Set(ids.map(Number))]

    if (bookIds.some(id => !Number.isInteger(id) || id <= 0)) {
        return res.status(400).json({
            message: "Invalid book IDs",
        })
    }

    try {
        const result = await pool.query(
            `
                DELETE FROM books
                WHERE id = ANY($1::int[])
                  AND user_id = $2
                RETURNING id
            `,
            [bookIds, req.user.id]
        )

        res.json({
            deletedIds: result.rows.map(book => book.id),
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: "Could not delete books",
        })
    }
})

//update a book's status or rating
router.patch("/:id", async (req, res) => {
    const bookId = Number(req.params.id)
    const {status, rating = null} = req.body

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID"
        })
    }

    if (!allowedStatuses.has(status)) {
        return res.status(400).json({
            message: "Invalid book status"
        })
    }

    const ratingNumber = rating === null || rating === "" ? null : Number(rating)

    if (ratingNumber !== null && (
        !Number.isFinite(ratingNumber) || ratingNumber < 0 || ratingNumber > 5
    )) {
        return res.status(400).json({
            message: "Rating must be between 0 and 5"
        })
    }

    if (status === "completed" && ratingNumber === null) {
        return res.status(400).json({
            message: "A rating is required for completed books",
        })
    }

    try {
        const result = await pool.query(
            `
                UPDATE books
                SET status = $1,
                    rating = $2
                WHERE id = $3
                  AND user_id = $4
                RETURNING
                    id,
                    title,
                    author,
                    rating::float AS rating,
                    status,
                    cover_id AS "coverId"
            `,
            [
                status,
                status === "completed" ? ratingNumber : null,
                bookId,
                req.user.id,
            ]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Book not found",
            })
        }

        res.json(result.rows[0])
    } catch (error) {
        console.error("Open Library cover search failed:", error)

        const timedOut =
            error.name === "TimeoutError" ||
            error.cause?.code === "UND_ERR_CONNECT_TIMEOUT"

        res.status(timedOut ? 504 : 502).json({
            message: timedOut
                ? "The book cover service timed out. Please try again."
                : "Could not search for book covers",
        })
    }
})

async function fetchWithRetry(url, options, attempts = 2) {
    let lastError

    for (let attempt = 0; attempt < attempts; attempt += 1) {
        try {
            const response = await fetch(url, {
                ...options,
                signal: AbortSignal.timeout(15000),
            })

            if (!response.ok) {
                throw new Error(
                    `Open Library returned ${response.status}`
                )
            }

            return response
        } catch (error) {
            lastError = error

            if (attempt < attempts - 1) {
                await new Promise(resolve =>
                    setTimeout(resolve, 1000)
                )
            }
        }
    }

    throw lastError
}

//search open library for matching book covers
router.get("/cover-search", async (req, res) => {
    const title = req.query.title?.trim()
    const author = req.query.author?.trim()

    if (!title || !author) {
        return res.status(400).json({
            message: "Title and author are required"
        })
    }

    const parameters = new URLSearchParams({
        title,
        author,
        fields: "key,title,author_name,cover_i,first_publish_year",
        limit: "5"
    })

    try {
        const response = await fetchWithRetry(
            `https://openlibrary.org/search.json?${parameters.toString()}`,
            {
                headers: {
                    "User-Agent": "SideNote/1.0 (alex17jorge17@gmail.com)",
                    "Accept": "application/json"
                }
            }
        )

        if (!response.ok) {
            throw new Error("Open Library request failed")
        }

        const data = await response.json()

        const matches = data.docs
            .filter(book => book.cover_i)
            .map(book => ({
                workId: book.key,
                title: book.title,
                authors: book.author_name ?? [],
                year: book.first_publish_year ?? null,
                coverId: book.cover_i,
                coverUrl:
                    `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            }))
        res.json(matches)

    } catch (error) {
        console.error(error)

        res.status(502).json({
            message: "Could not search for book covers"
        })
    }
})


export default router
