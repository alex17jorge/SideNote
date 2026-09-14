import { BookForm } from "../BookForm/BookForm"
import "../../shared/Modal.css"

//This component is responsible to show the modal when adding a new book
//contains BookForm where the user can fill up the book data
export function AddBookModal({onClose, onSubmit}){
    //this function lets the user exit the modal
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
                {/*BookForm for the input fields*/}
                <BookForm onCancel={onClose} onSubmit={onSubmit} />
            </div>
        </div>  
    )
}
