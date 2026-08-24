import { Router } from "express";
import { pool } from "../db.js";

const router = Router({ mergeParams: true })

async function userOwnsBook(bookId, userId) {
    const result = await pool.query(
        `SELECT 1 FROM books WHERE id = $1 AND user_id = $2`,
        [bookId, userId]
    )
    return result.rowCount > 0
}

router.get("/", async (req, res) => {
    const bookId = Number(req.params.bookId)

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID"
        })
    }

    try {
        if (!(await userOwnsBook(bookId, req.user.id))) {
            return res.status(404).json({ message: "Book not found" })
        }

        const result = await pool.query(
            `
                SELECT
                    id,
                    book_id AS "bookId",
                    type,
                    page,
                    mood,
                    text,
                    content,
                    created_at AS "createdAt"
                FROM annotations
                WHERE book_id = $1
                ORDER BY created_at DESC
            `,
            [bookId]
        )

        res.json(result.rows)
    } catch (error) {
        console.error(error)

        res.status(500).json({
            message: "Could not retrieve annotations"
        })
    }
})

const allowedTypes = new Set([
    "quote",
    "character",
    "thought",
    "reaction",
])

router.post("/", async (req, res) => {
    const bookId = Number(req.params.bookId)

    const {
        type,
        page,
        mood,
        text,
        content,
    } = req.body

    const pageNumber = Number(page)

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID"
        })
    }

    if (!allowedTypes.has(type)) {
        return res.status(400).json({
            message: "Invalid annotation type"
        })
    }

    if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
        return res.status(400).json({
            message: "Page must be a positive integer"
        })
    }

    if (!content?.trim()){
        return res.status(400).json({
            message: "Annotation content is required"
        })
    }

    if (type === "quote" && !text?.trim()){
        return res.status(400).json({
            message: "Quote text is required"
        })
    }

    try {
        if (!(await userOwnsBook(bookId, req.user.id))) {
            return res.status(404).json({ message: "Book not found" })
        }

        const result = await pool.query(`
            INSERT INTO annotations (
                book_id,
                type,
                page,
                mood,
                text,
                content
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING 
                id,
                book_id AS "bookId",
                type,
                page,
                mood,
                text,
                content,
                created_at AS "createdAt"
        `,
        [
            bookId,
            type,
            pageNumber,
            mood?.trim() || null,
            text?.trim() || null,
            content.trim(),
        ]
    )
    res.status(201).json(result.rows[0])
    } catch (error) {
        console.error(error)

        // PostgreSQL foreign-key violation:
        // the requested book does not exist.
        if (error.code === "23503") {
        return res.status(404).json({
            message: "Book not found",
        })
        }

        // PostgreSQL check-constraint or NOT NULL violation.
        if (error.code === "23514" || error.code === "23502") {
        return res.status(400).json({
            message: "Invalid annotation data",
        })
        }

        res.status(500).json({
        message: "Could not create annotation",
        })
    }
})

router.delete("/", async (req, res) => {
    const bookId = Number(req.params.bookId)
    const { ids } = req.body

    if (!Number.isInteger(bookId) || bookId <= 0) {
        return res.status(400).json({
            message: "Invalid book ID",
        })
    }

    if (!Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
            message: "Select at least one annotation to delete",
        })
    }

    const annotationIds = [...new Set(ids.map(Number))]

    if (annotationIds.some(id => !Number.isInteger(id) || id <= 0)) {
        return res.status(400).json({
            message: "Invalid annotation IDs",
        })
    }

    try {
        if (!(await userOwnsBook(bookId, req.user.id))) {
            return res.status(404).json({ message: "Book not found" })
        }

        const result = await pool.query(
            `
                DELETE FROM annotations
                WHERE book_id = $1
                  AND id = ANY($2::int[])
                RETURNING id
            `,
            [bookId, annotationIds]
        )

        res.json({
            deletedIds: result.rows.map(annotation => annotation.id),
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({
            message: "Could not delete annotations",
        })
    }
})

router.patch("/:annotationId", async (req, res) => {
    const bookId = Number(req.params.bookId)
    const annotationId = Number(req.params.annotationId)

    const {type, page, mood, text, content} = req.body

    const pageNumber = Number(page)

    if (
        !Number.isInteger(bookId) ||
        bookId <= 0 ||
        !Number.isInteger(annotationId) ||
        annotationId <= 0
    ) {
        return res.status(400).json({
            message: "Invalid book or annotation ID",
        })
    }

    if (!allowedTypes.has(type)) {
        return res.status(400).json({
            message: "Invalid annotation type",
        })
    }

    if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
        return res.status(400).json({
            message: "Page must be a positive integer",
        })
    }

    if (!content?.trim()) {
        return res.status(400).json({
            message: "Annotation content is required",
        })
    }

    if (type === "quote" && !text?.trim()) {
        return res.status(400).json({
            message: "Quote text is required",
        })
    }

    try {
        if (!(await userOwnsBook(bookId, req.user.id))) {
            return res.status(404).json({ message: "Book not found" })
        }

        const result = await pool.query(
            `
                UPDATE annotations
                SET
                    type = $1,
                    page = $2,
                    mood = $3,
                    text = $4,
                    content = $5
                WHERE id = $6
                  AND book_id = $7
                RETURNING
                    id,
                    book_id AS "bookId",
                    type,
                    page,
                    mood,
                    text,
                    content,
                    created_at AS "createdAt"
            `,
            [
                type,
                pageNumber,
                mood?.trim() || null,
                type === "quote"
                    ? text.trim()
                    : null,
                content.trim(),
                annotationId,
                bookId,
            ]
        )

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Annotation not found",
            })
        }

        res.json(result.rows[0])
    } catch (error) {
        console.error(error)

        if (error.code === "23514" || error.code === "23502") {
            return res.status(400).json({
                message: "Invalid annotation data",
            })
        }

        res.status(500).json({
            message: "Could not update annotation",
        })
    }
})

export default router
