import { useState } from "react"
import "../../shared/Form.css"

export function AnnotationForm({book, onCancel, onSubmit, initialValues = null}){
    const [type, setType] = useState(initialValues?.type ?? "thought")

    function handleSubmit(event){
        event.preventDefault()
        const formData = new FormData(event.currentTarget)

        onSubmit({
            bookId: book.id,
            type,
            page: Number(formData.get("page")),
            mood: formData.get("mood"),
            content: formData.get("content"),
            text: type === "quote" ? formData.get("text") : null
        })
    }

    return (
        <form className="note-form" onSubmit={handleSubmit}>
            <label>
                Type
                <select name="type" value={type} onChange={event => setType(event.target.value)}>
                    <option value="quote">Quote</option>
                    <option value="character">Character</option>
                    <option value="thought">Thought</option>
                    <option value="reaction">Reaction</option>
                </select>
            </label>

            {type === "quote" && (
                <label className="quote-field">
                    Quote
                    <textarea name="text" rows="3" defaultValue={initialValues?.text ?? ""} required />
                </label>
            )}

            <div className="form-row">
                <label>
                    Page
                    <input type="number" name="page" min="1" defaultValue={initialValues?.page ?? ""} required/>
                </label>
                <label>
                    Mood
                    <input type="text" name="mood" defaultValue={initialValues?.mood ?? ""} placeholder="Curious" />
                </label>
            </div>
            <label>
                Note
                <textarea name="content" rows="5" defaultValue={initialValues?.content ?? ""} required />
            </label>

            <div className="modal-actions">
                <button className="cancel-button" type="button" onClick={onCancel}>Cancel</button>
                <button className="save-button" type="submit">{initialValues ? "Save changes" : "Save note"}</button>
            </div>
        </form>
    )
}
