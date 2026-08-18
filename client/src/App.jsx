import "./App.css"
import { Routes, Route } from "react-router"
import { Library } from "./components/Library"
import { BookPage } from "./components/BookPage"
import { useState } from "react"
import { useEffect } from "react"

export default function App() {
  const [books, setBooks] = useState([])
  const [isLoadingBooks, setIsLoadingBooks] = useState(true)
  const [booksError, setBooksError] = useState("")

  useEffect(() => {
    const controller = new AbortController()

    async function loadBooks() {
      try {
        const response = await fetch("/api/books", {
          signal: controller.signal,
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Could not load books")
        }

        setBooks(data)
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(error)
          setBooksError(error.message)
        }
      }
      finally {
        setIsLoadingBooks(false)
      }
    }

    loadBooks()

    return () => controller.abort()
  }, [])
  

  async function addBook(newBook) {
    const response = await fetch("/api/books", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newBook)
    })

    const savedBook = await response.json()

    if (!response.ok) {
      throw new Error(savedBook.message || "Could not add book")
    }

    setBooks(currentBooks => [...currentBooks, savedBook])

    return savedBook
  }

  async function updateBook(bookId, updates) {
    const response = await fetch(`/api/books/${bookId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      }, body: JSON.stringify(updates)
    })

    const updatedBook = await response.json()

    if (!response.ok){
      throw new Error(
        updateBook.message || "Could not update book"
      )
    }

    setBooks(currentBooks => currentBooks.map(book => book.id === updatedBook.id ? updatedBook : book))

    return updatedBook

  }

  if (isLoadingBooks) {
    return <p>Loading library...</p>
  }

  if (booksError) {
    return <p>{booksError}</p>
  }
  
  return (
    <Routes>
      <Route path='/' element={<Library books={books} onAddBook={addBook}/>}/>
      <Route path="/books/:id" element={<BookPage books={books} onUpdateBook={updateBook}/>} />
  
    </Routes>
  )
}
