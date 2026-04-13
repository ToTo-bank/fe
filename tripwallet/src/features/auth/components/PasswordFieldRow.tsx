import type { ComponentProps } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { PasswordInput } from '@/features/auth/components/PasswordInput'

interface PasswordFieldRowProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>
  name: TName
  label: string
  required?: boolean
  showAriaLabel: string
  hideAriaLabel: string
  inputProps?: Omit<ComponentProps<'input'>, 'name' | 'value' | 'ref' | 'type'>
}

export function PasswordFieldRow<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  required = false,
  showAriaLabel,
  hideAriaLabel,
  inputProps,
}: PasswordFieldRowProps<TFieldValues, TName>) {
  const {
    onChange: inputOnChange,
    onBlur: inputOnBlur,
    ...restInputProps
  } = inputProps ?? {}

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-foreground data-[error=true]:text-foreground">
            <span className="inline-flex items-center gap-1">
              <span>{label}</span>
              {required ? (
                <span className="text-destructive" aria-hidden>
                  *
                </span>
              ) : null}
            </span>
          </FormLabel>
          <FormControl>
            <PasswordInput
              {...field}
              {...restInputProps}
              showAriaLabel={showAriaLabel}
              hideAriaLabel={hideAriaLabel}
              onChange={(event) => {
                field.onChange(event)
                inputOnChange?.(event)
              }}
              onBlur={(event) => {
                field.onBlur()
                inputOnBlur?.(event)
              }}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
