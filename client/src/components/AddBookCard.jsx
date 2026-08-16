import "./BookCard.css"

export function AddBookCard({onClick}) {
    return (
        <button className="add-book-card" type="button" onClick={onClick}>
            <span aria-hidden="true">+</span>
            Add Book
        </button>
    )
}