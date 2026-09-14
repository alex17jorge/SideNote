import { Link } from "react-router"
import "./BookSidebar.css"

const STATUSES = ["planned", "reading", "completed"]
const RATINGS = [1, 2, 3, 4, 5]

export function BookSidebar({
  book,
  status,
  rating,
  isSaving,
  error,
  onStatusChange,
  onRatingChange,
}) {
  return (
    <aside className="book-sidebar">
      <div className="sidebar-header">
        <Link to="/library">Back to library</Link>
      </div>

      <div className="book-cover">
        <span className="book-cover__fallback" aria-hidden="true">
          {book.title.charAt(0)}
        </span>
        {book.coverId && (
          <img
            className="book-cover__image"
            src={`https://covers.openlibrary.org/b/id/${book.coverId}-L.jpg?default=false`}
            alt={`Cover of ${book.title}`}
            onError={event => {
              event.currentTarget.style.display = "none"
            }}
          />
        )}
      </div>

      <div className="book-info">
        <h1>{book.title}</h1>
        <p>{book.author}</p>
      </div>

      <div className="book-stats">
        <div className="reading-state">
          <div className="reading-state__header">
            <span>Reading status</span>
            <span className="reading-state__save" aria-live="polite">
              {isSaving
                ? "Saving…"
                : status === "completed" && rating === ""
                  ? "Choose a rating"
                  : "Auto-saved"}
            </span>
          </div>

          <div className="status-options" role="group" aria-label="Reading status">
            {STATUSES.map(option => (
              <button
                key={option}
                type="button"
                className={status === option ? "active" : ""}
                onClick={() => onStatusChange(option)}
                disabled={isSaving}
                aria-pressed={status === option}
              >
                {option}
              </button>
            ))}
          </div>

          {status === "completed" && (
            <div className="rating-picker">
              <div className="rating-picker__label">
                <span>Your rating</span>
                <strong>
                  {rating === "" ? "—" : rating}
                  <small>/5</small>
                </strong>
              </div>

              <div
                className="rating-options"
                role="group"
                aria-label="Book rating out of 5 stars"
              >
                {RATINGS.map(score => (
                  <button
                    key={score}
                    type="button"
                    className={Number(rating) >= score ? "active" : ""}
                    onClick={() => onRatingChange(score)}
                    disabled={isSaving}
                    aria-label={`Rate ${score} out of 5 stars`}
                    aria-pressed={Number(rating) === score}
                  >
                    <span aria-hidden="true">★</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="reading-state__error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}
