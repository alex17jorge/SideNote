import "./BookCard.css"
import { Link } from "react-router"

export function BookCard({ book, index = 0 }) {
  const starCount = Math.min(5, Math.max(0, Math.round(Number(book.rating))))

  return (
    <Link
      to={`/books/${book.id}`}
      className="book-card"
      style={{ "--card-index": index }}
      aria-label={`Open ${book.title} by ${book.author}`}
    >
      <span className="book-card__spine" aria-hidden="true" />

      <div className="book-card__topline">
        <span className={`book-status book-status--${book.status}`}>
          {book.status}
        </span>
        <span className="book-card__number" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="book-card__title-block">
        <span className="book-card__initial" aria-hidden="true">
          {book.title.charAt(0)}
        </span>
        <h2>{book.title}</h2>
        <p>{book.author}</p>
      </div>

      <div className="book-card__footer">
        {book.rating !== null ? (
          <span
            className="book-card__rating"
            aria-label={`${book.rating} out of 5 stars`}
          >
            <span aria-hidden="true">{"★".repeat(starCount)}</span>
          </span>
        ) : (
          <span>TBC</span>
        )}
      </div>
    </Link>
  )
}
