import "./BookCard.css"
import { Link } from "react-router"

export function BookCard({
  book,
  index = 0,
  selectionMode = false,
  isSelected = false,
  onToggleSelection,
}) {
  const starCount = Math.min(5, Math.max(0, Math.round(Number(book.rating))))

  const cardContent = (
    <>
      <span className="book-card__spine" aria-hidden="true" />

      <div className="book-card__topline">
        <span className={`book-status book-status--${book.status}`}>
          {book.status}
        </span>
        {selectionMode ? (
          <span className="book-card__selection" aria-hidden="true">
            {isSelected ? "✓" : ""}
          </span>
        ) : (
          <span className="book-card__number" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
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
    </>
  )

  if (selectionMode) {
    return (
      <button
        type="button"
        className={`book-card book-card--selectable${isSelected ? " book-card--selected" : ""}`}
        style={{ "--card-index": index }}
        onClick={() => onToggleSelection(book.id)}
        aria-label={`${isSelected ? "Deselect" : "Select"} ${book.title} by ${book.author}`}
        aria-pressed={isSelected}
      >
        {cardContent}
      </button>
    )
  }

  return (
    <Link
      to={`/books/${book.id}`}
      className="book-card"
      style={{ "--card-index": index }}
      aria-label={`Open ${book.title} by ${book.author}`}
    >
      {cardContent}
    </Link>
  )
}
