// src/hooks/useMediaQuery.js
import { useState, useEffect } from 'react'

export function useMediaQuery(query) {
     const [matches, setMatches] = useState(false)

     useEffect(() => {
          const media = window.matchMedia(query)

          // Set initial value
          setMatches(media.matches)

          // Create listener function
          const listener = (event) => setMatches(event.matches)

          // Add listener
          media.addListener(listener)

          // Cleanup
          return () => media.removeListener(listener)
     }, [query])

     return matches
}
