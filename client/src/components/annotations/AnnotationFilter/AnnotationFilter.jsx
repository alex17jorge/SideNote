export function AnnotationFilter({setfilter}){
    return (
        <div className="annotation-filters">
            <button onClick={() => setFilter("all")}>
                All
            </button>
        </div>
    )
}