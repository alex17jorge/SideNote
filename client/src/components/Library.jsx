import { BookCard } from "./BookCard"
import { AddBookCard } from "./AddBookCard"
import { useState } from "react"
import { AddBookModal } from "./AddBookModal"

export function Library( {books, onAddBook}){
  const [isAddBookOpen, setIsAddBookOpen] = useState(false)

  return (
    <main className="library-page">
      <header className="library-header">
        <div className="library-heading">
          <span className="library-eyebrow">SideNote | Personal archive</span>
          <h1>Library</h1>
        </div>

        <div className="library-count" aria-label={`${books.length} books in your library`}>
          <strong>{books.length}</strong>
          <span>{books.length === 1 ? "book" : "books"}</span>
        </div>
      </header>

      <section className="book-grid" aria-label="Your books">
        <AddBookCard index={books.length} onClick={() => setIsAddBookOpen(true)}/>
        {books.map((book, index) => (
          <BookCard key={book.id} book={book} index={index}/>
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
