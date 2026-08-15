import { Link, useParams } from "react-router";
import { AnnotationList } from "./AnnotationList";
import './BookPage.css'
import { useState } from "react";
import { AddNoteModal } from "./AddNoteModal";

export function BookPage({books, annotations}) {
    const [filter, setFilter] = useState("all")
    const [isModalOpen, setIsModalOpen] = useState(false)

    const { id } = useParams()
    const bookId = Number(id)
    const book = books.find(book => book.id === bookId)

    const bookAnnotations = annotations.filter(annotation => annotation.bookId === bookId)

    const filteredAnnotations = bookAnnotations.filter((annotation) => {
        if (filter === "all") return true

        return annotation.type === filter
    })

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
                    <b>Cover</b>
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
                        <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
                        <button className={filter === "quote" ? "active" : ""} onClick={() => setFilter("quote")}>Quote</button>
                        <button className={filter === "character" ? "active" : ""} onClick={() => setFilter("character")}>Character</button>
                        <button className={filter === "thought" ? "active" : ""} onClick={() => setFilter("thought")}>Thought</button>
                        <button className={filter === "reaction" ? "active" : ""} onClick={() => setFilter("reaction")}>Reaction</button>
                    </div>
                    <button className="add-button" type="button" onClick={() => setIsModalOpen(true)}>
                        <span aria-hidden="true">＋</span>
                        Add note
                    </button>
                </div>

                <div className="annotations">
                    {filteredAnnotations.map(annotation => (
                            <AnnotationList key={annotation.id} annotation={annotation}/>
                    ))}
                </div>
            </main>

            {isModalOpen && (
                <AddNoteModal 
                    book={book} 
                    onClose={()=>setIsModalOpen(false)} 
                    onSubmit={newAnnotation => {
                        console.log(newAnnotation)
                        setIsModalOpen(false)
                    }} />
            )}
        </div>
    )
}