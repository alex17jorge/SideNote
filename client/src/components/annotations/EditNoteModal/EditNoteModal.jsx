import { AnnotationForm } from "../AnnotationForm/AnnotationForm";
import "../../shared/Modal.css"

export function EditNoteModal({book, annotation, onClose, onSubmit}) {
    function handleBackdropClick(event) {
        if (event.target === event.currentTarget) {
            onClose()
        }
    }

    return (
        <div className="modal-backdrop" onMouseDown={handleBackdropClick}>
            <div className="note-modal" role="dialog" aria-modal="true" aria-labelledby="edit-note-title">
                <div className="modal-header">
                    <div>
                        <span className="modal-eyebrow">
                            Edit annotation
                        </span>
                        <h2 id="edit-note-title">Edit note</h2>
                    </div>
                    <button className="modal-close" type="button" aria-label="Close modal" onClick={onClose}>
                        x
                    </button>
                </div>

                <AnnotationForm book={book} initialValues={annotation} onCancel={onClose} onSubmit={onSubmit}/>
            </div>
        </div>
    )
}
