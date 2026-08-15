import { Link, useParams } from "react-router";
import { AnnotationList } from "./AnnotationList";
import './BookPage.css'
import { useState } from "react";

export function BookPage({books, annotations}) {
    const [filter, setFilter] = useState("all")
    const [isFormOpen, setIsFormOpen] = useState(false)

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
                    <button className="add-button" type="button" onClick={() => setIsFormOpen(true)}>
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

            {isFormOpen && (
                <div className="modal-backdrop" onMouseDown={() => setIsFormOpen(false)}>
                    <div 
                        className="note-modal" 
                        role="dialog" 
                        aria-modal="true" 
                        aria-labelledby="note-modal-title"
                        onMouseDown={event => event.stopPropagation()}
                    >
                        <div className="modal-header">
                            <div>
                                <span className="modal-eyebrow">New Annotation</span>
                                <h2 id="note-modal-title">Add a note</h2>
                            </div>
                            <button className="modal-close" type="button" aria-label="Close modal" onClick={()=>setIsFormOpen(false)}>x</button>
                        </div>
                        <form className="note-form">
                            <label>
                                Type
                                <select name="type" defaultValue="thought">
                                    <option value="quote">Quote</option>
                                    <option value="character">Character</option>
                                    <option value="thought">Thought</option>
                                    <option value="reaction">Reaction</option>
                                </select>
                            </label>

                            <div className="form-row">
                                <label>
                                    Page
                                    <input type="number" name="page" min="1" max={book.totalPages} required/>
                                </label>
                                <label>
                                    Mood
                                    <input type="text" name="mood" placeholder="Curious" />
                                </label>
                            </div>
                            <label>
                                Note
                                <textarea name="content" rows="5" placeholder="What stood out to you?" required />
                            </label>

                            <div className="modal-actions">
                                <button className="cancel-button" type="button" onClick={()=>setIsFormOpen(false)}>Cancel</button>
                                <button className="save-button" type="submit">Save note</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}