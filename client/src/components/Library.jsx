import { BookCard } from "./BookCard"
import { AddBookCard } from "./AddBookCard"
import { useState } from "react"
import { AddBookModal } from "./AddBookModal"

export function Library({ books, onAddBook, onDeleteBooks }) {
  const [isAddBookOpen, setIsAddBookOpen] = useState(false)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [selectedBookIds, setSelectedBookIds] = useState(new Set())
  const [isDeleting, setIsDeleting] = useState(false)

  function toggleBookSelection(bookId) {
    setSelectedBookIds(currentIds => {
      const nextIds = new Set(currentIds)

      if (nextIds.has(bookId)) {
        nextIds.delete(bookId)
      } else {
        nextIds.add(bookId)
      }

      return nextIds
    })
  }

  function cancelDeleteMode() {
    if (isDeleting) return

    setIsDeleteMode(false)
    setSelectedBookIds(new Set())
  }

  async function deleteSelectedBooks() {
    if (selectedBookIds.size === 0 || isDeleting) return

    const count = selectedBookIds.size
    const noun = count === 1 ? "book" : "books"
    const confirmed = window.confirm(
      `Delete ${count} ${noun}? This will also delete all annotations for the selected ${noun}. This cannot be undone.`
    )

    if (!confirmed) return

    try {
      setIsDeleting(true)
      await onDeleteBooks([...selectedBookIds])
      setSelectedBookIds(new Set())
      setIsDeleteMode(false)
    } catch (error) {
      console.error(error)
      alert(error.message)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <main className="library-page">
      <header className="library-header">
        <div className="library-heading">
          <span className="library-eyebrow">SideNote | Personal archive</span>
          <h1>Library</h1>
        </div>

        <div className="library-meta">
          <div className="library-count" aria-label={`${books.length} books in your library`}>
            <strong>{books.length}</strong>
            <span>{books.length === 1 ? "book" : "books"}</span>
          </div>

          <div className="library-delete-actions">
            {isDeleteMode && (
              <button
                type="button"
                className="library-delete-cancel"
                onClick={cancelDeleteMode}
                disabled={isDeleting}
              >
                Cancel
              </button>
            )}

            <button
              type="button"
              className="library-delete-button"
              onClick={isDeleteMode
                ? deleteSelectedBooks
                : () => setIsDeleteMode(true)}
              disabled={
                isDeleting ||
                books.length === 0 ||
                (isDeleteMode && selectedBookIds.size === 0)
              }
            >
              {isDeleting
                ? "Deleting..."
                : isDeleteMode
                  ? `Delete selected (${selectedBookIds.size})`
                  : "Delete books"}
            </button>
          </div>
        </div>
      </header>

      <section
        className="book-grid"
        aria-label={isDeleteMode ? "Select books to delete" : "Your books"}
      >
        {!isDeleteMode && (
          <AddBookCard index={books.length} onClick={() => setIsAddBookOpen(true)}/>
        )}
        {books.map((book, index) => (
          <BookCard
            key={book.id}
            book={book}
            index={index}
            selectionMode={isDeleteMode}
            isSelected={selectedBookIds.has(book.id)}
            onToggleSelection={toggleBookSelection}
          />
        ))}
      </section>

      {isAddBookOpen && (
        <AddBookModal 
          onClose={()=>setIsAddBookOpen(false)} 
          onSubmit={async newBook => {
            try {
              await onAddBook(newBook)
              setIsAddBookOpen(false)
            } catch (error) {
              console.error(error)
              alert(error.message)
            }
           
            
          }}
        />
      )}

    </main>
  )
}
