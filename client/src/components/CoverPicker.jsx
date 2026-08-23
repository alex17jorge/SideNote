import { useEffect, useState } from "react";
import "./CoverPicker.css"

//this component lets user to search for book covers based on the title and author 
//shows results and the user select on cover
export function CoverPicker({title, author, selectedCoverId, onSelect}){
    const [results, setResults] = useState([])
    const [isSearching, setIsSearching] = useState(false)
    const [error, setError] = useState("")

    //whenever title or author changes clear the old results and any old error message
    useEffect(() => {
        setResults([])
        setError("")
    }, [title, author])

    //function that sends a request to the backend to find cover images for the current title and author
    //when function is called, the app is currently searching and clear previous error
    //Then gets the parameters from the current title and author
    //the parameter is converted into something like: title=Dune&author=Frank+Herbert
    //this is then included in the request.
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
            // convert response into javascript data
            const data = await response.json()
            //check if the request succeed
            if (!response.ok) {
                throw new Error(
                    data.message || "Could not search for covers"
                )
            }
            //if everything succeed, store the returned covers in results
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
            {/*Contains buttons for interacting with the cover picker
                - the first button is the find covers buttons, when it is clicked it calls the search function
                  which sends request to the backend. the button is disabled if the title is empty or author is empty
                  or a search is alreadt happening.
                - the second button is also shown if a cover has actually been selected. If it is clicked, it clears the 
                   selected cover
            */}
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
            {/*If the request results is not empty then display the covers.
                loop through every cover result and creates one button for each result.
            */}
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
