import { useState } from "react"
import { CoverPicker } from "./CoverPicker"

export function BookForm({onCancel, onSubmit}) {
    const [title, setTitle] = useState("")
    const [author, setAuthor] = useState("")
    const [coverId, setCoverId] = useState(null)
    
    function handleTitleChange(event){
        setTitle(event.target.value)
        setCoverId(null)
    }

    function handleAuthorChange(event){
        setAuthor(event.target.value)
        setCoverId(null)
    }

    function handleSubmit(event){
        event.preventDefault()

        const formData = new FormData(event.currentTarget)
        const rating = formData.get("rating")

        onSubmit({
            title: formData.get("title"),
            author: formData.get("author"),
            rating: rating === "" ? null : Number(rating),
            status: formData.get("status"),
            coverId
        })
    }

    return (
        <form className="note-form" onSubmit={handleSubmit}>
            <label>
                Title
                <input 
                    type="text" 
                    name="title" 
                    value={title}
                    onChange={handleTitleChange}
                    placeholder="Book title" 
                    required />
            </label>

            <label>
                Author
                <input
                type="text"
                name="author"
                value={author}
                onChange={handleAuthorChange}
                placeholder="Author name"
                required
                />
            </label>

            <CoverPicker title={title} author={author} selectedCoverId={coverId} onSelect={setCoverId}/>

            <div className="form-row">
                <label>
                Rating
                <input
                    type="number"
                    name="rating"
                    min="0"
                    max="10"
                    step="0.5"
                    placeholder="0–10"
                />
                </label>

                <label>
                Status
                <select name="status" defaultValue="planned">
                    <option value="planned">Planned</option>
                    <option value="reading">Reading</option>
                    <option value="completed">Completed</option>
                </select>
                </label>
            </div>

            <div className="modal-actions">
                <button
                className="cancel-button"
                type="button"
                onClick={onCancel}
                >
                Cancel
                </button>

                <button className="save-button" type="submit">
                Add book
                </button>
            </div>

        </form>
    )
}
