import { BookCard } from "./BookCard"
import { AddBookCard } from "./AddBookCard"

export function Library( {books}){

  return (
    <div>
      <h1>Library</h1>
      <div className="book-grid">
        {books.map(book => (
          <BookCard key={book.id} book={book}/>
        ))}
        <AddBookCard/>
      </div>

    </div>
  )
}