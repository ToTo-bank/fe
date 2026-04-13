import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

export type InviteCodePolicy = 'numeric' | 'alphanumeric'

interface InviteCodeInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  maxLength?: number
  policy?: InviteCodePolicy
  placeholder?: string
  errorMessage?: string
  autoFocus?: boolean
}

export function InviteCodeInput({
  value,
  onChange,
  onSubmit,
  maxLength = 4,
  policy = 'numeric',
  placeholder,
  errorMessage,
  autoFocus = true,
}: InviteCodeInputProps) {
  const handleChange = (nextValue: string) => {
    const sanitizedValue =
      policy === 'numeric'
        ? nextValue.replace(/\D/g, '').slice(0, maxLength)
        : nextValue.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, maxLength)

    onChange(sanitizedValue)
  }

  return (
    <div className="space-y-2">
      <Input
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && value.length === maxLength) {
            onSubmit?.()
          }
        }}
        placeholder={placeholder ?? `${maxLength}자리 코드를 입력`}
        autoFocus={autoFocus}
        maxLength={maxLength}
        inputMode={policy === 'numeric' ? 'numeric' : 'text'}
        pattern={policy === 'numeric' ? '[0-9]*' : '[a-zA-Z0-9]*'}
        className={cn(
          'h-14 rounded-2xl border-border/70 bg-background text-center text-xl font-bold transition-all focus-visible:ring-primary/30',
          policy === 'numeric' ? 'tracking-[0.3em]' : 'tracking-[0.15em]',
        )}
        aria-label="입장코드"
        aria-invalid={Boolean(errorMessage)}
      />
      {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}
    </div>
  )
}
