interface GroupCardPinIndicatorProps {
  length: number
}

export function GroupCardPinIndicator({ length }: GroupCardPinIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl bg-card px-5 py-5 shadow-sm">
      {Array.from({ length: 4 }, (_, index) => {
        const isFilled = index < length
        return (
          <span
            key={index}
            className={`h-3.5 w-3.5 rounded-full transition-colors ${
              isFilled ? 'bg-primary' : 'bg-muted'
            }`}
            aria-hidden
          />
        )
      })}
      <span className="sr-only">입력된 비밀번호 자리수 {length}/4</span>
    </div>
  )
}
