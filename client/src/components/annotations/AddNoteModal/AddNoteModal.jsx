import { AnnotationForm } from "../AnnotationForm/AnnotationForm";
import "../../shared/Modal.css"

export function AddNoteModal({book, onClose, onSubmit}){
    function handleBackdropClick(event){
        if(event.target === event.currentTarget){
            onClose()
        }
    }

    return (
        <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
            <div 
                className="note-modal" 
                role="dialog" 
                aria-modal="true" 
                aria-labelledby="note-modal-title"
            >
                <div className="modal-header">
                    <div>
                        <span className="modal-eyebrow">New Annotation</span>
                        <h2 id="note-modal-title">Add a note</h2>
                    </div>
                    <button className="modal-close" type="button" aria-label="Close modal" onClick={onClose}>x</button>
                </div>

                <AnnotationForm book={book} onCancel={onClose} onSubmit={onSubmit}/>
            </div>
        </div>
    )
}
