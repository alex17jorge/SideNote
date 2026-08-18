import { Link, useParams } from "react-router";
import { AnnotationList } from "./AnnotationList";
import './BookPage.css'
import { useState, useEffect } from "react";
import { AddNoteModal } from "./AddNoteModal";
import { EditNoteModal } from "./EditNoteModal";

export function BookPage({books, onUpdateBook}) {
    const [annotations, setAnnotations] = useState([])
    const [isLoadingAnnotations, setIsLoadingAnnotations] = useState(true)
    const [annotationError, setAnnotationError] = useState("")

    const [editingAnnotation, setEditingAnnotation] = useState(null)

    const [filter, setFilter] = useState("all")
    const [isModalOpen, setIsModalOpen] = useState(false)

    const { id } = useParams()
    const bookId = Number(id)
    const book = books.find(book => book.id === bookId)

    const [status, setStatus] = useState(book?.status ?? "planned")
    const [rating, setRating] = useState(book?.rating ?? "")
    const [isSavingBook, setIsSavingBook] = useState(false)
    const [bookUpdateError, setBookUpdateError] = useState("")

    const bookAnnotations = annotations



    useEffect(() => {
        const controller = new AbortController()

        async function loadAnnotations() {
            setIsLoadingAnnotations(true)
            setAnnotationError("")

            try {
                const response = await fetch (`/api/books/${bookId}/annotations`, {
                    signal: controller.signal
                })
                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data.message || "Could not load annotations"
                    )
                }

                setAnnotations(data)
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error)
                    setAnnotationError(error.message)
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingAnnotations(false)
                }
            }
        }

        loadAnnotations()

        return () => controller.abort()
    }, [bookId])

    async function addAnnotation(newAnnotation){
        const response = await fetch(`/api/books/${bookId}/annotations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            }, body: JSON.stringify(newAnnotation)
        })

        const savedAnnotation = await response.json()

        if (!response.ok){
            throw new Error(
                savedAnnotation.message || "Could not add annotation"
            )
        }

        setAnnotations(currentAnnotations => [
            savedAnnotation, 
            ...currentAnnotations,
        ])

        return savedAnnotation
    }

    async function handleBookUpdate(event) {
        event.preventDefault()
        setBookUpdateError("")

        if (status === "completed" && rating == ""){
            setBookUpdateError("Please provide a rating")
            return
        }

        try {
            setIsSavingBook(true)
            await onUpdateBook(book.id, {
                status, rating: status === "completed" ? Number(rating) : null,
            })
        } catch (error) {
            setBookUpdateError(error.message)
        } finally {
            setIsSavingBook(false)
        }
    }

    async function updateAnnotation(annotationId, updates) {
        const response = await fetch(
            `/api/books/${bookId}/annotations/${annotationId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(updates),
            }
        )

        const updatedAnnotation = await response.json()

        if (!response.ok) {
            throw new Error(
                updatedAnnotation.message ||
                "Could not update annotation"
            )
        }

        setAnnotations(currentAnnotations =>
            currentAnnotations.map(annotation =>
                annotation.id === updatedAnnotation.id
                    ? updatedAnnotation
                    : annotation
            )
        )

        return updatedAnnotation
    }

    if (!book) {
        return (
            <div>
                <h1>Book not found</h1>
                <Link to='/'>Back to Library</Link>
            </div>
        )
    }

    const filteredAnnotations = bookAnnotations.filter((annotation) => {
        if (filter === "all") return true

        return annotation.type === filter
    })

    return (
        <div className="book-page">

            <aside className="book-sidebar">
                <div className="sidebar-header">
                    <Link to="/">Back to library</Link>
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
                            onError={(event) => {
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
                    <form className="book-update-form" onSubmit={handleBookUpdate}>
                        <label htmlFor="book-status">
                            Status
                        </label>

                        <select
                            id="book-status"
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                        >
                            <option value="reading">Reading</option>
                            <option value="planned">Planned</option>
                            <option value="completed">Completed</option>
                        </select>

                        {status === "completed" && (
                            <label htmlFor="book-rating">
                                Rating
                                <input
                                    id="book-rating"
                                    type="number"
                                    min="0"
                                    max="10"
                                    step="0.5"
                                    value={rating}
                                    onChange={(event) => setRating(event.target.value)}
                                    placeholder="0–10"
                                    required
                                />
                            </label>
                        )}

                        {bookUpdateError && (
                            <p role="alert">{bookUpdateError}</p>
                        )}

                        <button type="submit" disabled={isSavingBook}>
                            {isSavingBook ? "Saving..." : "Save changes"}
                        </button>
                    </form>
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
                    {isLoadingAnnotations && (
                        <p>Loading annotations...</p>
                    )}

                    {!isLoadingAnnotations && annotationError && (
                        <p>{annotationError}</p>
                    )}
                    
                    {!isLoadingAnnotations && !annotationError && 
                        filteredAnnotations.length === 0 && (
                            <p>No annotations found.</p>
                    )}

                    {!isLoadingAnnotations && !annotationError && 
                        filteredAnnotations.map(annotation => (
                            <AnnotationList key={annotation.id} annotation={annotation} onEdit={setEditingAnnotation}/>
                    ))}




                </div>
            </main>

            {isModalOpen && (
                <AddNoteModal 
                    book={book} 
                    onClose={()=>setIsModalOpen(false)} 
                    onSubmit={async newAnnotation => {
                        try {
                            await addAnnotation(newAnnotation)
                            setFilter("all")
                            setIsModalOpen(false)
                        } catch (error) {
                            console.error(error)
                            setAnnotationError(error.message)
                        }
                        
                    }} />
            )}

            {editingAnnotation && (
                <EditNoteModal
                    book={book}
                    annotation={editingAnnotation}
                    onClose={() => setEditingAnnotation(null)}
                    onSubmit={async updates => {
                        try {
                            await updateAnnotation(
                                editingAnnotation.id,
                                updates
                            )

                            setEditingAnnotation(null)
                        } catch (error) {
                            console.error(error)
                            setAnnotationError(error.message)
                        }
                    }}
                />
            )}


        </div>
    )
}
