import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"
import { AddNoteModal } from "../../components/annotations/AddNoteModal/AddNoteModal"
import { AnnotationList } from "../../components/annotations/AnnotationList/AnnotationList"
import { AnnotationToolbar } from "../../components/annotations/AnnotationToolbar/AnnotationToolbar"
import { BookSidebar } from "../../components/books/BookSidebar/BookSidebar"
import { EditNoteModal } from "../../components/annotations/EditNoteModal/EditNoteModal"
import "./BookPage.css"

//This component is the second page/route of the app
//this is a the page for one specific book that manages the book's details and all of its notes
export function BookPage({ books, onUpdateBook }) {
  const [annotations, setAnnotations] = useState([])
  const [isLoadingAnnotations, setIsLoadingAnnotations] = useState(true)
  const [annotationError, setAnnotationError] = useState("")
  const [editingAnnotation, setEditingAnnotation] = useState(null)
  const [filter, setFilter] = useState("all")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [selectedAnnotationIds, setSelectedAnnotationIds] = useState(new Set())
  const [isDeletingAnnotations, setIsDeletingAnnotations] = useState(false)

  const { id } = useParams()
  const bookId = Number(id)
  const book = books.find(currentBook => currentBook.id === bookId)

  const [status, setStatus] = useState(book?.status ?? "planned")
  const [rating, setRating] = useState(book?.rating ?? "")
  const [isSavingBook, setIsSavingBook] = useState(false)
  const [bookUpdateError, setBookUpdateError] = useState("")

  //responding for loading all annotations for the current book from the backend whenever the book changes.
  //this effect runs when the component first loads and whenever bookId changes (changing books)
  useEffect(() => {
    const controller = new AbortController() //for cancelling request

    //when this function is called, set mode to loading annotations and clear old errors
    //fetch the annotations of the book using its id 
    //convert reponse to javascript data
    async function loadAnnotations() {
      setIsLoadingAnnotations(true)
      setAnnotationError("")

      try {
        const response = await fetch(`/api/books/${bookId}/annotations`, {
          signal: controller.signal,
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Could not load annotations")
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

  //responsible for sending a new annotation to the backend and then adding the saved annotation 
  //into the page's annotations state.
  //the function sends a post request and tells the server the data is JSON
  async function addAnnotation(newAnnotation) {
    const response = await fetch(`/api/books/${bookId}/annotations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newAnnotation),
    })

    const savedAnnotation = await response.json()

    if (!response.ok) {
      throw new Error(savedAnnotation.message || "Could not add annotation")
    }
    //add the new saved annotation into the current annotations
    setAnnotations(currentAnnotations => [
      savedAnnotation,
      ...currentAnnotations,
    ])

    return savedAnnotation
  }

  //responsible for saving changes to the current's book status and rating
  //mark that a book is currently happening
  //calls the onupdatebook function with the current book's id and an object containing new status and rating
  //only keeps a rating if its status is completed
  async function saveBookUpdate(nextStatus, nextRating) {
    setBookUpdateError("")

    try {
      setIsSavingBook(true)
      const updatedBook = await onUpdateBook(book.id, {
        status: nextStatus,
        rating: nextStatus === "completed" ? Number(nextRating) : null,
      })

      setStatus(updatedBook.status)
      setRating(updatedBook.rating ?? "")
    } catch (error) {
      setStatus(book.status)
      setRating(book.rating ?? "")
      setBookUpdateError(error.message)
    } finally {
      setIsSavingBook(false)
    }
  }

  //handles what happens when the user changes the book's reading status
  //function is stopped if the book is already being saved or the new status is the same as the current
  function handleStatusChange(nextStatus) {
    if (isSavingBook || nextStatus === status) return

    setStatus(nextStatus)
    setBookUpdateError("")

    if (nextStatus !== "completed") {
      saveBookUpdate(nextStatus, null)
    }
  }

  function handleRatingChange(nextRating) {
    if (isSavingBook) return

    setRating(nextRating)
    saveBookUpdate("completed", nextRating)
  }


  //responsible for sending changes to one exisiting annotation to the backend then replacing the 
  //old annotation in local state with the updated version returned by the backend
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
        updatedAnnotation.message || "Could not update annotation"
      )
    }
    //goes through every annotation in the current array
    //for each annotation check if the id matches the id that was just updated and replace old with the new one
    setAnnotations(currentAnnotations =>
      currentAnnotations.map(annotation =>
        annotation.id === updatedAnnotation.id
          ? updatedAnnotation
          : annotation
      )
    )

    return updatedAnnotation
  }

  //same job as togglebookselection but for annotations.
  function toggleAnnotationSelection(annotationId) {
    setSelectedAnnotationIds(currentIds => {
      const nextIds = new Set(currentIds)

      if (nextIds.has(annotationId)) {
        nextIds.delete(annotationId)
      } else {
        nextIds.add(annotationId)
      }

      return nextIds
    })
  }

  function cancelDeleteMode() {
    if (isDeletingAnnotations) return

    setIsDeleteMode(false)
    setSelectedAnnotationIds(new Set())
  }

  //responsible for deleting all annotations the user selected in delete mode
  //function stops if there are no selected annotation or a deletion is already happening
  async function deleteSelectedAnnotations() {
    if (selectedAnnotationIds.size === 0 || isDeletingAnnotations) return

    const count = selectedAnnotationIds.size
    const noun = count === 1 ? "note" : "notes"
    const confirmed = window.confirm(
      `Delete ${count} ${noun}? This cannot be undone.`
    )

    if (!confirmed) return

    try {
      setIsDeletingAnnotations(true)
      setAnnotationError("")

      //send a delete request  to the backend for this book's annotations
      const response = await fetch(`/api/books/${bookId}/annotations`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: [...selectedAnnotationIds] }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Could not delete annotations")
      }

      //keep only the annotations whose ids are not in deletedids
      const deletedIds = new Set(result.deletedIds)
      setAnnotations(currentAnnotations =>
        currentAnnotations.filter(
          annotation => !deletedIds.has(annotation.id)
        )
      )
      setSelectedAnnotationIds(new Set())
      setIsDeleteMode(false)
    } catch (error) {
      console.error(error)
      alert(error.message)
    } finally {
      setIsDeletingAnnotations(false)
    }
  }
  
  if (!book) {
    return (
      <div>
        <h1>Book not found</h1>
        <Link to="/library">Back to Library</Link>
      </div>
    )
  }

  const filteredAnnotations = annotations.filter(annotation => {
    if (filter === "all") return true

    return annotation.type === filter
  })

  return (
    <div className="book-page">
      <BookSidebar
        book={book}
        status={status}
        rating={rating}
        isSaving={isSavingBook}
        error={bookUpdateError}
        onStatusChange={handleStatusChange}
        onRatingChange={handleRatingChange}
      />

      <main className="book-content">
        <AnnotationToolbar
          filter={filter}
          annotationCount={annotations.length}
          selectedCount={selectedAnnotationIds.size}
          isDeleteMode={isDeleteMode}
          isDeleting={isDeletingAnnotations}
          onFilterChange={setFilter}
          onAddNote={() => setIsModalOpen(true)}
          onStartDelete={() => setIsDeleteMode(true)}
          onCancelDelete={cancelDeleteMode}
          onDeleteSelected={deleteSelectedAnnotations}
        />

        <AnnotationList
          annotations={filteredAnnotations}
          isLoading={isLoadingAnnotations}
          error={annotationError}
          selectionMode={isDeleteMode}
          selectedAnnotationIds={selectedAnnotationIds}
          onEdit={setEditingAnnotation}
          onToggleSelection={toggleAnnotationSelection}
        />
      </main>

      {isModalOpen && (
        <AddNoteModal
          book={book}
          onClose={() => setIsModalOpen(false)}
          onSubmit={async newAnnotation => {
            try {
              await addAnnotation(newAnnotation)
              setFilter("all")
              setIsModalOpen(false)
            } catch (error) {
              console.error(error)
              setAnnotationError(error.message)
            }
          }}
        />
      )}

      {editingAnnotation && (
        <EditNoteModal
          book={book}
          annotation={editingAnnotation}
          onClose={() => setEditingAnnotation(null)}
          onSubmit={async updates => {
            try {
              await updateAnnotation(editingAnnotation.id, updates)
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
