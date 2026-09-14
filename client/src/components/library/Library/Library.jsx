import { BookCard } from "../../books/BookCard/BookCard"
import { AddBookCard } from "../../books/AddBookCard/AddBookCard"
import { useState } from "react"
import { useNavigate } from "react-router"
import { AddBookModal } from "../../books/AddBookModal/AddBookModal"


//main purpose of Library is to display the user's book and manage main actions
//displaying books, adding a book and deleting books
export function Library({ books, onAddBook, onDeleteBooks }) {
  const [isAddBookOpen, setIsAddBookOpen] = useState(false)
  const [isDeleteMode, setIsDeleteMode] = useState(false)
  const [selectedBookIds, setSelectedBookIds] = useState(new Set())
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    setIsLoggingOut(true)

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Could not log out")
      }

      navigate("/login")
    } catch (error) {
      console.error(error)
      alert(error.message)
      setIsLoggingOut(false)
    }
  }

  //used when the user is in delete mode, and click a book
  //used to toggle whether that book is selected
  //the function takes in a book id which is the id of the book the user just clicked.
  //the selectedBookIds state is the collection of the currently selected book ids
  //instead of directly using selectedBookIds, take the most current version of the state
  //and make a new set instead of modifying it. 
  // -> check if the book id is in the current set, if it is -> means book already selected -> unselect it
  // if the new book id is not in the set, add it as selected.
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

  //function exits delete mode and clears the current book selections
  //if the user is deleting books, function does nothing
  //if user is out, turns off delete mode and clears all selected book ids
  //cancel delete mode -> leave delete mode + unselect every book
  function cancelDeleteMode() {
    if (isDeleting) return

    setIsDeleteMode(false)
    setSelectedBookIds(new Set())
  }

  //this function handles the actual delection of the books the user selected
  //function stops if the selectedBookIds is empty and a deletion is alreadt happening
  //then get the size of selectedBookIds for warning purposes
  //use browser confirmation popup for delete confirmation
  //if deletion is not confirmed, stop the function
  //if deletion is confirmed, tell UI that deletion is happening
  // -> pass the selectedBookIds into the delete function where the values are converted into an array (...)
  // -> if deletion succeeds, clear selected books and exit delete mode
  // -> if something goes wrong, throws an error
  // -> finally, the app is no longer deleting whether the deletion succeeds or not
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
      {/*header shows the title, how many books there are and 
         shows the delete/cancel button
      */}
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

          {/*cancel button is only shown if user is in deleting mode*/} 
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
            {/* This is the delete button 
              -> when it is first clicked, it checks if the app is in delete mode
                if it is, then calls deleteSelectedBooks. If it is not in delete mode
                put it in delete mode.
              -> the app is disabled if the deletion is currently happening, there are 
                no books in the library, or when it is in delete mode and there is no
                selected books yet.
            */}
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

          <button
            type="button"
            className="library-logout-button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </button>
        </div>
      </header>
      
      {/* section part shows the add book card, loops through books and 
          creates a book card for every book.
        -> if the app is in delete mode, hide the addbookcard.
      */}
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
      
      {/* if the add book card is clicked opens the modal form to add a book
        -> newBook is the book data created in the form and this data is passed on to
           the onaddbook function. If the operation is successful, close the modal.
           throws an error if something wrong happens
      */}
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
