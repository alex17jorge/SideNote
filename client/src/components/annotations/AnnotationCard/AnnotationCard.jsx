import "./AnnotationCard.css"

export function AnnotationCard({
  annotation,
  onEdit,
  selectionMode = false,
  isSelected = false,
  onToggleSelection,
}) {
  const content = (
    <>
      <div className="annotation-header">
        <span>{annotation.type}</span>
        <span>{annotation.mood}</span>
        <span>Page {annotation.page}</span>

        {selectionMode ? (
          <span className="annotation-selection" aria-hidden="true">
            {isSelected ? "✓" : ""}
          </span>
        ) : (
          <button
            type="button"
            className="edit-annotation-button"
            onClick={() => onEdit(annotation)}
          >
            Edit
          </button>
        )}
      </div>

      {annotation.type === "quote" && (
        <blockquote className="annotation-quote">
          &quot;{annotation.text}&quot;
        </blockquote>
      )}
      <p className="annotation-note">{annotation.content}</p>
    </>
  )

  if (selectionMode) {
    return (
      <button
        type="button"
        className={`annotation-card annotation-card--selectable${isSelected ? " annotation-card--selected" : ""}`}
        onClick={() => onToggleSelection(annotation.id)}
        aria-label={`${isSelected ? "Deselect" : "Select"} ${annotation.type} note on page ${annotation.page}`}
        aria-pressed={isSelected}
      >
        {content}
      </button>
    )
  }

  return <div className="annotation-card">{content}</div>
}
