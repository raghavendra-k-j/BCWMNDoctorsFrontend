import { useState } from "react"
import { XIcon, SearchIcon } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Button } from "@/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group"

interface SearchProps {
  placeholder?: string
  onTextChanged: (query: string) => void
  className?: string
}

export function SearchInput({
  placeholder = "Search...",
  onTextChanged,
  className,
}: SearchProps) {
  const [query, setQuery] = useState("")

  const clearSearch = () => {
    setQuery("")
    onTextChanged("")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setQuery(value)
    onTextChanged(value)
  }

  return (
    <InputGroup className={cn("shadow-[var(--button-shadow)]", className)}>
      <InputGroupAddon align="inline-start">
        <SearchIcon className="h-4 w-4 text-tertiary" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        placeholder={placeholder}
        value={query}
        onChange={handleInputChange}
        className={cn("pl-10", query && "pr-10", "[&::-webkit-search-cancel-button]:hidden")}
      />
      {query && (
        <InputGroupAddon align="inline-end">
          <Button
            type="button"
            onClick={clearSearch}
            variant="ghost"
            size="icon"
            className="size-4 hover:text-foreground text-muted-foreground"
          >
            <XIcon className="size-full" />
          </Button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}