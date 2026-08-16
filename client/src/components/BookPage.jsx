import { Link, useParams } from "react-router";
import { AnnotationList } from "./AnnotationList";
import './BookPage.css'
import { useState, useEffect } from "react";
import { AddNoteModal } from "./AddNoteModal";

export function BookPage({books}) {
    const [annotations, setAnnotations] = useState([])
    const [isLoadingAnnotations, setIsLoadingAnnotations] = useState(true)
    const [annotationError, setAnnotationError] = useState("")

    const [filter, setFilter] = useState("all")
    const [isModalOpen, setIsModalOpen] = useState(false)

    const { id } = useParams()
    const bookId = Number(id)
    const book = books.find(book => book.id === bookId)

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
                            <AnnotationList key={annotation.id} annotation={annotation} />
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
        </div>
    )
}
