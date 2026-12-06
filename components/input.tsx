"use client";

interface InputProps {
  input: string;
  setInput: (value: string) => void;
  selectedModelId: string;
  isGeneratingResponse: boolean;
  isReasoningEnabled: boolean;
  onSubmit: () => void;
}

export function Input({ input, setInput, isGeneratingResponse, onSubmit }: InputProps) {
  return (
    <textarea
      aria-label="Message"
      placeholder="Ask anything, or describe what you want to build..."
      value={input}
      rows={2}
      onChange={(event) => setInput(event.currentTarget.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          if (input.trim() && !isGeneratingResponse) onSubmit();
        }
      }}
    />
  );
}
