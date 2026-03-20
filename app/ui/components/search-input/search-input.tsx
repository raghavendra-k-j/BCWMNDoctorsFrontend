import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/ui/components/input-group"
import { cn } from "@/ui/utils/cn"
import { SearchIcon, XIcon } from "lucide-react"
import { useState } from "react"
import { TooltipView } from "@/ui/components/tooltip/tooltip"

interface SearchProps {
  placeholder?: string
  onTextChanged: (query: string) => void
  className?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function SearchInput({
  placeholder = "Search...",
  onTextChanged,
  className,
  value,
  onChange,
}: SearchProps) {
  const [internalQuery, setInternalQuery] = useState("")

  const query = value !== undefined ? value : internalQuery

  const clearSearch = () => {
    if (onChange) {
      const fakeEvent = { target: { value: "" } } as React.ChangeEvent<HTMLInputElement>
      onChange(fakeEvent)
    } else {
      setInternalQuery("")
    }
    onTextChanged("")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    if (onChange) {
      onChange(e)
    } else {
      setInternalQuery(newValue)
    }
    onTextChanged(newValue)
  }

  return (
    <TooltipView
      trigger={
        <InputGroup className={cn("shadow-(--button-shadow)", className)}>
          <InputGroupAddon align="inline-start">
            <SearchIcon className="h-4 w-4 text-tertiary" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder={placeholder}
            value={query}
            onChange={handleInputChange}
            className={cn("pl-10 !text-sm", query && "pr-10", "[&::-webkit-search-cancel-button]:hidden")}
          />
          {query && (
            <InputGroupButton
              onClick={clearSearch}
            >
              <XIcon />
            </InputGroupButton>
          )}
        </InputGroup>
      }
      content={placeholder}
    />
  )
}