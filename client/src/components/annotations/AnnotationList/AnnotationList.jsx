import { AnnotationCard } from "../AnnotationCard/AnnotationCard"
import "./AnnotationList.css"

export function AnnotationList({
  annotations,
  isLoading,
  error,
  selectionMode,
  selectedAnnotationIds,
  onEdit,
  onToggleSelection,
}) {
  if (isLoading) {
    return <div className="annotations"><p>Loading annotations...</p></div>
  }

  if (error) {
    return <div className="annotations"><p>{error}</p></div>
  }

  if (annotations.length === 0) {
    return <div className="annotations"><p>Nothing annotated yet.</p></div>
  }

  return (
    <div className="annotations">
      {annotations.map(annotation => (
        <AnnotationCard
          key={annotation.id}
          annotation={annotation}
          onEdit={onEdit}
          selectionMode={selectionMode}
          isSelected={selectedAnnotationIds.has(annotation.id)}
          onToggleSelection={onToggleSelection}
        />
      ))}
    </div>
  )
}
