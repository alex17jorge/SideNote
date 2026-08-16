import { BookForm } from "./BookForm"
import "./BookPage.css"

export function AddBookModal({onClose, onSubmit}){
    function handlebackdropClick(event){
        if (event.target === event.currentTarget) {
            onClose()
        }
    }

    return (
        <div className="modal-backdrop" onMouseDown={handlebackdropClick}>
            <div 
                className="note-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="book-modal-title"
            >
                <div className="modal-header">
                    <div>
                        <span className="modal-eyebrow">New Book</span>
                        <h2 id="book-modal-title">Add to library</h2>
                    </div>
                    <button 
                        className="modal-close"
                        type="button"
                        aria-label="Close modal"
                        onClick={onClose}
                    >
                        x
                    </button>
                </div>

                <BookForm onCancel={onClose} onSubmit={onSubmit} />
            </div>
        </div>  
    )
}