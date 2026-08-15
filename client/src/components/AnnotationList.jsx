import "./BookPage.css"

export function AnnotationList({annotation}){
    return (
        <div className="annotation-card">
            <div className="annotation-header">
                <span>{annotation.type}</span>
                <span>{annotation.mood}</span>
                <span>Page {annotation.page}</span>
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