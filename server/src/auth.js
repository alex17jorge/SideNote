import passport from "passport"
import { Strategy as LocalStrategy } from "passport-local"
import argon2 from "argon2"
import { pool } from "./db.js"

const publicUser = user => ({
    id: user.id,
    email: user.email,
})

passport.use(
    new LocalStrategy(
        { usernameField: "email" },
        async (email, password, done) => {
            try {
                const result = await pool.query(
                    `SELECT id, email, password_hash FROM users WHERE email = $1`,
                    [email.trim().toLowerCase()]
                )
                const user = result.rows[0]

                if (!user || !(await argon2.verify(user.password_hash, password))) {
                    return done(null, false, { message: "Incorrect email or password" })
                }

                return done(null, publicUser(user))
            } catch (error) {
                return done(error)
            }
        }
    )
)

passport.serializeUser((user, done) => done(null, user.id))

passport.deserializeUser(async (id, done) => {
    try {
        const result = await pool.query(
            `SELECT id, email FROM users WHERE id = $1`,
            [id]
        )
        done(null, result.rows[0] ? publicUser(result.rows[0]) : false)
    } catch (error) {
        done(error)
    }
})

export function requireAuth(req, res, next) {
    if (req.isAuthenticated()) {
        return next()
    }

    res.status(401).json({ message: "Authentication required" })
}

export { passport }
