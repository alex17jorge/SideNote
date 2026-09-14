import "../BookCard/BookCard.css"


//this component is for adding a book in the library page.
//when it is clicked, it opens the addbookmodal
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
