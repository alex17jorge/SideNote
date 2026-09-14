import "./AnnotationToolbar.css"

const FILTERS = ["all", "quote", "character", "thought", "reaction"]

//this component is the annotation tool bar of the book page. 
//handles the annotation filtering and the main annotation actions like adding and deleting notes
export function AnnotationToolbar({
  filter,
  annotationCount,
  selectedCount,
  isDeleteMode,
  isDeleting,
  onFilterChange,
  onAddNote,
  onStartDelete,
  onCancelDelete,
  onDeleteSelected,
}) {
  return (
    <div className="annotation-controls">
      <div className="annotation-filters">
        {FILTERS.map(option => (
          <button
            key={option}
            type="button"
            className={filter === option ? "active" : ""}
            onClick={() => onFilterChange(option)}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="annotation-actions">
        {isDeleteMode && (
          <button
            type="button"
            className="annotation-delete-cancel"
            onClick={onCancelDelete}
            disabled={isDeleting}
          >
            Cancel
          </button>
        )}

        {!isDeleteMode && (
          <button className="add-button" type="button" onClick={onAddNote}>
            <span aria-hidden="true">＋</span>
            Add note
          </button>
        )}

        <button
          type="button"
          className={`annotation-delete-button${isDeleteMode ? " active" : ""}`}
          onClick={isDeleteMode ? onDeleteSelected : onStartDelete}
          disabled={
            isDeleting ||
            annotationCount === 0 ||
            (isDeleteMode && selectedCount === 0)
          }
        >
          {isDeleting
            ? "Deleting..."
            : isDeleteMode
              ? `Delete selected (${selectedCount})`
              : "Delete notes"}
        </button>
      </div>
    </div>
  )
}
