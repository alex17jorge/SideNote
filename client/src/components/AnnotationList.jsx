import "./BookPage.css"

export function AnnotationList({annotation, onEdit}){
    return (
        <div className="annotation-card">
            <div className="annotation-header">
                <span>{annotation.type}</span>
                <span>{annotation.mood}</span>
                <span>Page {annotation.page}</span>

                <button type="button" className="edit-annotation-button" onClick={()=> onEdit(annotation)}>
                    Edit
                </button>
            </div>

            {annotation.type === 'quote' && (
                <blockquote className="annotation-quote">
                    "{annotation.text}"
                </blockquote>
            )}
            <p className="annotation-note">{annotation.content}</p>
        </div>
    )
}