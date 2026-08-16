import { BookCard } from "./BookCard"
import { AddBookCard } from "./AddBookCard"
import { useState } from "react"
import { AddBookModal } from "./AddBookModal"

export function Library( {books, onAddBook}){
  const [isAddBookOpen, setIsAddBookOpen] = useState(false)
  return (
    <div>
      <h1>Library</h1>
      <div className="book-grid">
        {books.map(book => (
          <BookCard key={book.id} book={book}/>
        ))}
        <AddBookCard onClick={() => setIsAddBookOpen(true)}/>
      </div>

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

    </div>
  )
}