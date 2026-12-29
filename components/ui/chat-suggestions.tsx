import { Button } from './button'

/** Starter questions for an empty conversation. */
export function ChatSuggestions({
  suggestions,
  onSelect,
}: {
  suggestions: string[]
  onSelect: (question: string) => void
}) {
  // One button per question; choosing one sends it.
  return (
    <ul className="flex flex-col items-start gap-2">
      {suggestions.map((question) => (
        <li key={question}>
          <Button
            variant="outline"
            className="h-auto py-1.5 text-left whitespace-normal"
            onClick={() => onSelect(question)}
          >
            {question}
          </Button>
        </li>
      ))}
    </ul>
  )
}
