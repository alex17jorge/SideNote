import "./App.css"
import { Routes, Route, useLocation } from "react-router"
import { Library } from "./components/library/Library/Library"
import { BookPage } from "./pages/BookPage/BookPage"
import { LoginPage } from "./pages/LoginPage/LoginPage"
import { RegisterPage } from "./pages/RegisterPage/RegisterPage"
import { useState } from "react"
import { useEffect } from "react"

export default function App() {
  const [books, setBooks] = useState([]) //use for storing books
  const [isLoadingBooks, setIsLoadingBooks] = useState(true) 
  const [booksError, setBooksError] = useState("")
  const location = useLocation()

  //useEffect(())
  //Purpose: 
  //    When this component first renders, fetch the books from the backend. If the component disappears
  //    before the request finishes, cancel the request.
  useEffect(() => {
    if (!location.pathname.startsWith("/library") && !location.pathname.startsWith("/books")) {
      setIsLoadingBooks(false)
      return
    }

    const controller = new AbortController() //can cancel the fetch request later

    //function to get the books.
    //sends a GET request to /api/books and waits until the server sends reponse before moving on
    //the server sends a JSON response and convert that into a javascript value
    //then check if the request is successful, if it is save the books into setBooks(data)
    // if failed throw an error and goes to catch and show error message
    async function loadBooks() {
      try {
        const response = await fetch("/api/books", { 
          signal: controller.signal,                
        })

        const data = await response.json()  //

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

    return () => controller.abort() //cancels unfinished request
  }, [location.pathname])
  

  //addBook is for adding a new book to the backend, then updating the book state so the new book appears in the UI
  //sends a POST request to /api/books and tells server it is sending JSON
  //since fetch cannot directly send javascript object, convert it into JSON
  //wait for the server response, if successful -> update the setBooks state to include the new book
  //if unsuccessful -> throw an error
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

  //this function is used to update the rating and status a book
  //sends a PATCH request and sends the converted updates
  //If succesful -> find the matching book in the React state and replace it then re-render
  //if unsuccessful -> throw error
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

  //this function deletes one or more books from the backend and removes those deleted books from the React state
  //sends a DELETE request to /api/books along with the IDs of JSON to be deleted
  //if request successful -> create a set of the deleted ids and use that filter the React state
  //if request is unsuccessful -> throw an error
  async function deleteBooks(bookIds) {
    const response = await fetch("/api/books", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ids: bookIds })
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.message || "Could not delete books")
    }

    const deletedIds = new Set(result.deletedIds)
    setBooks(currentBooks =>
      currentBooks.filter(book => !deletedIds.has(book.id))
    )

    return result.deletedIds
  }

  //when books are loading
  if (isLoadingBooks) {
    return <p>Loading library...</p>
  }

  //for books error
  if (booksError) {
    return <p>{booksError}</p>
  }
  
  return (
    //The main routes in the app
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/library" element={<Library books={books} onAddBook={addBook} onDeleteBooks={deleteBooks}/>} />
      <Route path="/books/:id" element={<BookPage books={books} onUpdateBook={updateBook}/>} />
  
    </Routes>
  )
}
