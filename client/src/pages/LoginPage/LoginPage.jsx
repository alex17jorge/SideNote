import { useState } from "react"
import { Link, useNavigate } from "react-router"
import "./LoginPage.css"

export function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(event){
    event.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || `Could not log in (${response.status})`)
      }
      navigate("/library")
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <span className="login-eyebrow">
          SideNote
        </span>
        <h1>Log in</h1>
        <p>Continue to your personal library</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" name="email" value={email} onChange={event => setEmail(event.target.value)} required />
          </label>

          <label>
            Password
            <input type="password" name="password" value={password} onChange={event => setPassword(event.target.value)} required />
          </label>

          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Logging in…" : "Log in"}</button>
        </form>

        <p className="login-register">Don't have account? <Link to="/register">Sign up</Link></p>
      </section>
    </main>
  )
}
