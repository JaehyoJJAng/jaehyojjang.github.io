import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'gatsby'

const Search = ({ data }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [inputRef]) 

  const handleInputChange = event => {
    const query = event.target.value
    setQuery(query)
    if (query.length > 0) {
      const filteredResults = data.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase())
      )
      setResults(filteredResults)
    } else {
      setResults([])
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder="Search..."
        className="w-full p-3 mb-4 rounded-md border-gray-300 focus:outline-none focus:border-indigo-500"
      />
      <ul>
        {results.map(item => (
          <li key={item.id} className="mb-2">
            <Link to={item.slug} className="text-blue-600 hover:underline">
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Search
