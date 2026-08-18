import "./BookCard.css"

export function AddBookCard({onClick, index = 0}) {
    return (
        <button
            className="add-book-card"
            type="button"
            onClick={onClick}
            style={{ "--card-index": index }}
        >
            <span className="add-book-card__icon" aria-hidden="true">+</span>
            <span className="add-book-card__label">Add a book</span>
            <span className="add-book-card__hint">Start a new margin</span>
        </button>
    )
}
