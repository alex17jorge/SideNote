export function AnnotationFilter({filter, set}){
    return (
        <div className="annotation-filters">
            <button onClick={() => setFilter("all")}>
                All
            </button>
        </div>
    )
}