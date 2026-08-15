import "./BookCard.css"
import { Link } from "react-router"

export function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <h2>{book.title}</h2>
      <p>{book.author}</p>
      <p>{book.status}</p>
    </Link>
  )
}