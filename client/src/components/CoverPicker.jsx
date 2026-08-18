import { useEffect, useState } from "react";

export function CoverPicker({title, author, selectedCoverId, onSelect}){
    const [results, setResults] = useState([])
    const [isSearching, setIsSearching] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        setResults([])
        setError("")
    }, [title, author])

    async function searchCovers() {
        setIsSearching(true)
        setError("")

        const parameters = new URLSearchParams({
            title,
            author,
        })

        try {
            const response = await fetch(
                `/api/books/cover-search?${parameters.toString()}`
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(
                    data.message || "Could not search for covers"
                )
            }

            setResults(data)

            if (data.length === 0) {
                setError(error.message)
            }
        } catch (error) {
            console.error(error)
            setError(error.message)
        } finally {
            setIsSearching(false)
        }
    }

    return (
        <div className="cover-picker">
            <div className="cover-picker__actions">
                <button type="button" 
                    className="cover-search-button" 
                    onClick={searchCovers} 
                    disabled={
                        !title.trim() ||
                        !author.trim() ||
                        isSearching}
                    >
                    {isSearching ? "Searching..." : "Find covers"}
                </button>

                {selectedCoverId && (
                    <button type="button" className="cover-clear-button" onClick={()=> onSelect(null)}>
                        Remove selection
                    </button>
                )}
            </div>
             {error && (
                <p className="cover-search-error" role="alert">
                    {error}
                </p>
            )}

            {results.length > 0 && (
                <div className="cover-results" aria-label="Choose a book cover">
                    {results.map(result => (
                        <button
                            key={`${result.workId}-${result.coverId}`}
                            type="button"
                            className={
                                selectedCoverId === result.coverId
                                    ? "cover-option selected"
                                    : "cover-option"
                            }
                            aria-pressed={selectedCoverId === result.coverId}
                            onClick={() =>onSelect(result.coverId)}
                        >
                            <img src={result.coverUrl} alt={`Cover of ${result.title}`}/>
                            <span>
                                {result.year ?? "Unknown year"}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}