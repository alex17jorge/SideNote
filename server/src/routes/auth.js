import { Router } from "express"
import argon2 from "argon2"
import { pool } from "../db.js"
import { passport } from "../auth.js"

const router = Router()

router.post("/register", async (req, res, next) => {
    const email = req.body.email?.trim().toLowerCase()
    const password = req.body.password

    if (!email || !email.includes("@") || typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            message: "Enter a valid email and a password with at least 8 characters",
        })
    }

    try {
        const passwordHash = await argon2.hash(password)
        const result = await pool.query(
            `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email`,
            [email, passwordHash]
        )

        req.login(result.rows[0], error => {
            if (error) return next(error)
            res.status(201).json({ user: result.rows[0] })
        })
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({ message: "An account with that email already exists" })
        }
        next(error)
    }
})

router.post("/login", (req, res, next) => {
    passport.authenticate("local", (error, user, info) => {
        if (error) return next(error)
        if (!user) return res.status(401).json({ message: info?.message || "Could not log in" })

        req.login(user, loginError => {
            if (loginError) return next(loginError)
            res.json({ user })
        })
    })(req, res, next)
})

router.post("/logout", (req, res, next) => {
    req.logout(error => {
        if (error) return next(error)
        req.session.destroy(sessionError => {
            if (sessionError) return next(sessionError)
            res.clearCookie("connect.sid")
            res.status(204).end()
        })
    })
})

router.get("/me", (req, res) => {
    res.json({ user: req.user ?? null })
})

export default router
