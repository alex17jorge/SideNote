import { Link, useParams } from "react-router";
import { AnnotationList } from "./AnnotationList";
import gatsbyCover from "../images/gatsby_cover.jpg"
import './BookPage.css'

export function BookPage({books, annotations}) {
    const { id } = useParams()
    const bookId = Number(id)
    const book = books.find(book => book.id === bookId)

    const bookAnnotations = annotations.filter(annotation => annotation.bookId === bookId)

    if (!book) {
        return (
            <div>
                <h1>Book not found</h1>
                <Link to='/'>Back to Library</Link>
            </div>
        )
    }

    return (
        <div className="book-page">

            <aside className="book-sidebar">
                <div className="sidebar-header">
                    <Link to="/">Back to library</Link>
                </div>

                <div className="book-cover">
                    <img src={gatsbyCover} alt="The Great Gatsby Cover" />
                </div>

                <div className="book-info">
                    <h1>{book.title}</h1>
                    <p>{book.author}</p>
                </div>

                <div className="book-stats">
                    <div>
                        <span>Page </span>
                        <span>{book.currentPage} / {book.totalPages}</span>
                    </div>
                    <div>
                        <span>Status: </span>
                        <span>{book.status}</span>
                    </div>
                    <div>
                        <span>Annotations </span>
                        <span>{bookAnnotations.length}</span>
                    </div>
                </div>

            </aside>

            <main className="book-content">
                <div className="annotation-controls">
                    <div className="annotation-filters">
                        <button>All</button>
                        <button>Quote</button>
                        <button>Character</button>
                        <button>Thought</button>
                        <button>Reaction</button>
                    </div>
                    <span>Annotations Shown</span>
                </div>

                <div className="annotations">
                    {bookAnnotations.map(annotation => (
                            <AnnotationList key={annotation.id} annotation={annotation}/>
                    ))}
                </div>
            </main>
        </div>
    )
}