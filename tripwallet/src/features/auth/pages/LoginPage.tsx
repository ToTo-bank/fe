import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { PasswordFieldRow } from '@/features/auth/components/PasswordFieldRow'
import { TextFieldRow } from '@/features/auth/components/TextFieldRow'
import { login } from '@/features/auth/api/loginApi'
import { getMe } from '@/features/auth/api/meApi'
import {
  loginDefaultValues,
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/loginSchema'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { ApiError } from '@/services/api/client'
import { ROUTES } from '@/utils/constants/routes'

async function submitLogin(values: LoginFormValues) {
  return login({
    email: values.email,
    password: values.password,
  })
}

function getDefaultNameFromEmail(email: string) {
  return email.split('@')[0] || email
}

export function LoginPage() {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: loginDefaultValues,
    mode: 'onChange',
  })

  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      const loginRes = await submitLogin(values)
      const accessToken = loginRes.data.accessToken

      // Persist token first so api client can auto-attach Authorization on /auth/me.
      setAuth({
        accessToken,
        user: {
          name: getDefaultNameFromEmail(values.email),
          email: values.email,
        },
      })

      const meRes = await getMe()
      const me = meRes.data

      setAuth({
        accessToken,
        user: {
          userId: me.userId,
          name: me.name,
          email: me.email,
        },
      })

      navigate('/')
    } catch (error: unknown) {
      let message = '로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'

      if (error instanceof ApiError) {
        if (error.status === 400) {
          message = '입력값 형식을 다시 확인해 주세요.'
        } else if (error.status === 401) {
          message = '이메일 또는 비밀번호가 올바르지 않습니다.'
        } else if (error.status >= 500 || error.status === 0) {
          message = '서버 또는 네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
        }
      }

      form.setError('root', { message })
    }
  })

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-background px-5 py-8">
      <div className="my-auto">
        <header>
          <p className="text-sm font-medium text-primary">TOgether</p>
          <h1 className="mt-2 text-2xl font-bold text-foreground">로그인</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            계정으로 로그인하고 모임 지갑 서비스를 시작해 보세요.
          </p>
        </header>

        <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-500 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <Form {...form}>
            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <TextFieldRow
                control={form.control}
                name="email"
                label="이메일"
                required
                inputProps={{
                  type: 'email',
                  inputMode: 'email',
                  placeholder: 'example@email.com',
                  autoComplete: 'email',
                  enterKeyHint: 'next',
                  className:
                    'h-11 rounded-md border-border/80 bg-background/95 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25',
                }}
              />

              <PasswordFieldRow
                control={form.control}
                name="password"
                label="비밀번호"
                required
                showAriaLabel="비밀번호 표시"
                hideAriaLabel="비밀번호 숨기기"
                inputProps={{
                  placeholder: '비밀번호를 입력해 주세요',
                  autoComplete: 'current-password',
                  enterKeyHint: 'done',
                  className:
                    'h-11 rounded-md border-border/80 bg-background/95 pr-11 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25',
                }}
              />

              {form.formState.errors.root?.message ? (
                <p className="text-sm text-destructive">
                  {form.formState.errors.root.message}
                </p>
              ) : null}

              <Button
                type="submit"
                variant="gradient"
                className="mt-2 h-11 w-full rounded-md text-sm font-semibold shadow-sm transition-[transform,box-shadow,filter] duration-200 hover:shadow-md active:scale-[0.99] disabled:scale-100"
                disabled={!form.formState.isValid || form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? '로그인 중...' : '로그인'}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          계정이 없으신가요?{' '}
          <Link
            to={ROUTES.signUp}
            className="font-medium text-primary transition-colors hover:text-primary/80"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  )
}
