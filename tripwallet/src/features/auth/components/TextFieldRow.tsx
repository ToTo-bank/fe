import type { ComponentProps } from 'react'
import type { Control, FieldPath, FieldValues } from 'react-hook-form'

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface TextFieldRowProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>
  name: TName
  label: string
  required?: boolean
  inputProps?: Omit<ComponentProps<'input'>, 'name' | 'value' | 'ref'>
  normalizeValue?: (value: string) => string
}

export function TextFieldRow<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  required = false,
  inputProps,
  normalizeValue,
}: TextFieldRowProps<TFieldValues, TName>) {
  const {
    className: inputClassName,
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
            <Input
              {...field}
              {...restInputProps}
              className={cn('h-11 rounded-md bg-background', inputClassName)}
              onChange={(event) => {
                const nextValue = normalizeValue
                  ? normalizeValue(event.target.value)
                  : event.target.value
                field.onChange(nextValue)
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
