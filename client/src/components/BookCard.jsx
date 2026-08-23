import "./BookCard.css"
import { Link } from "react-router"


//this function is responsible for the visual card of the books displayed in the library page
//shows book's status, title, author, rating, position/index in the library
export function BookCard({
  book,
  index = 0,
  selectionMode = false,
  isSelected = false,
  onToggleSelection,
}) {

  //for each book, get the book rating to be displayed in the library
  const starCount = Math.min(5, Math.max(0, Math.round(Number(book.rating))))

  //cardContent is the shared visual content inside every book card
  const cardContent = (
    <>
      <span className="book-card__spine" aria-hidden="true" />

      <div className="book-card__topline">
        {/*shows the book status*/}
        <span className={`book-status book-status--${book.status}`}>
          {book.status}
        </span>
        {/*checks if the bookcard is current being used in selection/delete mode
            if a book is currently selected, show check mark.
            if not in selection mode, show the book's number in the library instead
        */}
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
        <h2>{book.title}</h2>
        <p>{book.author}</p>
      </div>
      
      {/*if the rating field of a book is not null, show the value at the footer. 
        if it is null then show TBC instead.
      */}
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

  //if the user is in deletemode, show the book cards in delete-selection mode where they can
  //toggle books to be deleted.
  //card content is passed on as a button. If a book card is clicked, sent that book's id to toggle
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

  //if selectionmode is false, the book card becomes a router link, which connects to the book page.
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
