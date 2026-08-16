export function BookForm({onCancel, onSubmit}) {
    function handleSubmit(event){
        event.preventDefault()

        const formData = new FormData(event.currentTarget)
        const rating = formData.get("rating")

        onSubmit({
            title: formData.get("title"),
            author: formData.get("author"),
            currentPage: Number(formData.get("currentPage")),
            totalPages: Number(formData.get("totalPages")),
            rating: rating === "" ? null : Number(rating),
            status: formData.get("status"),
        })
    }

    return (
        <form className="note-form" onSubmit={handleSubmit}>
            <label>
                Title
                <input type="text" name="title" placeholder="Book title" required />
            </label>

            <label>
                Author
                <input
                type="text"
                name="author"
                placeholder="Author name"
                required
                />
            </label>

            <div className="form-row">
                <label>
                Current page
                <input
                    type="number"
                    name="currentPage"
                    min="0"
                    defaultValue="0"
                    required
                />
                </label>

                <label>
                Total pages
                <input
                    type="number"
                    name="totalPages"
                    min="1"
                    required
                />
                </label>
            </div>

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