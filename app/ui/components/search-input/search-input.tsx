import { useState, useEffect, useRef } from "react"
import { XIcon, SearchIcon } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Button } from "@/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group"

interface SearchProps {
  placeholder?: string
  onTextChanged: (query: string) => void
  debounceMs?: number
  className?: string
}

export function SearchInput({
  placeholder = "Search...",
  onTextChanged,
  debounceMs = 300,
  className,
}: SearchProps) {
  const [query, setQuery] = useState("")
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const clearSearch = () => {
    setQuery("")
    onTextChanged("")
  }

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      onTextChanged(query)
    }, debounceMs)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, onTextChanged, debounceMs])

  return (
    <InputGroup className={cn("shadow-[var(--button-shadow)]", className)}>
      <InputGroupAddon align="inline-start">
        <SearchIcon className="h-4 w-4 text-tertiary" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className={cn("pl-10", query && "pr-10", "[&::-webkit-search-cancel-button]:hidden")}
      />
      {query && (
        <InputGroupAddon align="inline-end">
          <Button
            type="button"
            onClick={clearSearch}
            variant="ghost"
            size="icon"
            className="h-4 w-4 hover:text-foreground text-muted-foreground"
          >
            <XIcon className="h-4 w-4" />
          </Button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}