import "./App.css"
import { AddBookCard } from "./components/AddBookCard"
import { Routes, Route } from "react-router"
import { Library } from "./components/Library"
import { BookPage } from "./components/BookPage"

export default function App() {
  const books = [
    {
      id: 1,
      title: "The Great Gatsby",
      author: "F. Scott Fitzgerald",
      currentPage: 84,
      totalPages: 180,
      rating: 7,
      status: "reading",
    },
    {
      id: 2,
      title: "1984",
      author: "George Orwell",
      currentPage: 328,
      totalPages: 328,
      rating: 7,
      status: "completed",
    }
  ]

  const annotations = [
    {
      id: 1,
      bookId: 1,
      type: "quote",
      page: 23,
      content: "I like how hopeful this line feels.",
      mood: "hopeful",
      createdAt: "2026-08-12",
      text: "Even the smallest person can change the course of the future."
  },

  {
      id: 2,
      bookId: 1,
      type: "character",
      page: 48,
      content: "Bilbo is becoming more confident compared to the beginning.",
      mood: "curious",
      createdAt: "2026-08-12",
      character: "Bilbo Baggins"
  },

  {
      id: 3,
      bookId: 1,
      type: "thought",
      page: 67,
      content: "I think this moment might be foreshadowing a bigger conflict later.",
      mood: "suspicious",
      createdAt: "2026-08-12"
  }
  
  ]
  return (
    <Routes>
      <Route path='/' element={<Library books={books}/>}/>
      <Route path="/books/:id" element={<BookPage books={books} annotations={annotations}/>} />
    </Routes>
  )
}
