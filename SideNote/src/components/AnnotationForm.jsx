export function AnnotationForm({book, onCancel, onSubmit}){
    function handleSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.currentTarget)

        onSubmit({
            bookId: book.id,
            type: formData.get("type"),
            page: Number(formData.get("page")),
            mood: formData.get("mood"),
            content: formData.get("content"),
        })
    }

    return (
        <form className="note-form" onSubmit={handleSubmit}>
            <label>
                Type
                <select name="type" defaultValue="thought">
                    <option value="quote">Quote</option>
                    <option value="character">Character</option>
                    <option value="thought">Thought</option>
                    <option value="reaction">Reaction</option>
                </select>
            </label>

            <div className="form-row">
                <label>
                    Page
                    <input type="number" name="page" min="1" max={book.totalPages} required/>
                </label>
                <label>
                    Mood
                    <input type="text" name="mood" placeholder="Curious" />
                </label>
            </div>
            <label>
                Note
                <textarea name="content" rows="5" placeholder="What stood out to you?" required />
            </label>

            <div className="modal-actions">
                <button className="cancel-button" type="button" onClick={()=>setIsFormOpen(false)}>Cancel</button>
                <button className="save-button" type="submit">Save note</button>
            </div>
        </form>
    )
}