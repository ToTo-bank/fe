import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { PasswordFieldRow } from "@/features/auth/components/PasswordFieldRow";
import { TextFieldRow } from "@/features/auth/components/TextFieldRow";
import { signUpDefaultValues, signUpSchema, type SignUpFormValues } from "@/features/auth/schemas/signUpSchema";
import { ROUTES } from "@/utils/constants/routes";

import { signUp } from "../api/signupApi";
import { useNavigate } from 'react-router-dom'
import { ApiError } from '@/services/api/client'

function sanitizePhoneNumber(value: string) {
  return value.replace(/\D/g, "").slice(0, 11);
}

async function submitSignUp(values: SignUpFormValues) {
  await signUp({
    name: values.name,
    phoneNumber: values.phoneNumber,
    email: values.email,
    password: values.password,
  });  
}

export function SignUpPage() {
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: signUpDefaultValues,
    mode: "onChange",
  });

const navigate = useNavigate()
const onSubmit = form.handleSubmit(async (values) => {
  try {
    await submitSignUp(values)

    navigate('/login', { state: { signUpSuccess: true } })
  } catch (error: unknown) {
    let message = '일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.'

    if (error instanceof ApiError) {
      if (error.status === 400) {
        message = '입력값 형식을 다시 확인해 주세요.'
      } else if (error.status === 409) {
        message = '이미 가입된 이메일 또는 전화번호입니다.'
      } else if (error.status >= 500 || error.status === 0) {
        message = '서버 또는 네트워크 오류가 발생했어요. 잠시 후 다시 시도해 주세요.'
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
          <h1 className="mt-2 text-2xl font-bold text-foreground">회원가입</h1>
          <p className="mt-2 text-sm text-muted-foreground">간단한 정보 입력 후 서비스를 시작해보세요</p>
        </header>

        <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-500 rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
          <Form {...form}>
            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <TextFieldRow
                control={form.control}
                name="name"
                label="이름"
                required
                inputProps={{
                  type: "text",
                  placeholder: "이름을 입력해주세요",
                  autoComplete: "name",
                  enterKeyHint: "next",
                  className:
                    "h-11 rounded-md border-border/80 bg-background/95 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25",
                }}
              />

              <TextFieldRow
                control={form.control}
                name="phoneNumber"
                label="휴대폰 번호"
                required
                inputProps={{
                  type: "tel",
                  inputMode: "numeric",
                  placeholder: "01012345678",
                  autoComplete: "tel",
                  maxLength: 11,
                  enterKeyHint: "next",
                  className:
                    "h-11 rounded-md border-border/80 bg-background/95 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25",
                }}
                normalizeValue={sanitizePhoneNumber}
              />

              <TextFieldRow
                control={form.control}
                name="email"
                label="이메일"
                required
                inputProps={{
                  type: "email",
                  inputMode: "email",
                  placeholder: "example@email.com",
                  autoComplete: "email",
                  enterKeyHint: "next",
                  className:
                    "h-11 rounded-md border-border/80 bg-background/95 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25",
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
                  placeholder: "비밀번호를 입력해주세요",
                  autoComplete: "new-password",
                  enterKeyHint: "next",
                  className:
                    "h-11 rounded-md border-border/80 bg-background/95 pr-11 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25",
                }}
              />

              <PasswordFieldRow
                control={form.control}
                name="confirmPassword"
                label="비밀번호 확인"
                required
                showAriaLabel="비밀번호 확인 표시"
                hideAriaLabel="비밀번호 확인 숨기기"
                inputProps={{
                  placeholder: "비밀번호를 다시 입력해주세요",
                  autoComplete: "new-password",
                  enterKeyHint: "done",
                  className:
                    "h-11 rounded-md border-border/80 bg-background/95 pr-11 transition-[box-shadow,border-color,background-color] duration-200 focus-visible:border-primary/70 focus-visible:ring-primary/25",
                }}
              />

              {form.formState.errors.root?.message ? <p className="text-sm text-destructive">{form.formState.errors.root.message}</p> : null}

              <Button
                type="submit"
                variant="gradient"
                className="mt-2 h-11 w-full rounded-md text-sm font-semibold shadow-sm transition-[transform,box-shadow,filter] duration-200 hover:shadow-md active:scale-[0.99] disabled:scale-100"
                disabled={!form.formState.isValid || form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? "가입 중..." : "회원가입"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          이미 계정이 있나요?{" "}
          <Link to={ROUTES.login} className="font-medium text-primary">
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
