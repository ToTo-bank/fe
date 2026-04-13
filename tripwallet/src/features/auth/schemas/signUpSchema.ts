import { z } from 'zod'

export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, '이름을 입력해주세요.'),
    phoneNumber: z
      .string()
      .min(1, '휴대폰 번호를 입력해주세요.')
      .regex(/^\d{10,11}$/, '휴대폰 번호는 숫자 10~11자리로 입력해주세요.'),
    email: z
      .string()
      .min(1, '이메일을 입력해주세요.')
      .email('올바른 이메일 형식이 아닙니다.'),
    password: z
      .string()
      .min(1, '비밀번호를 입력해주세요.')
      .min(8, '비밀번호는 최소 8자 이상이어야 합니다.'),
    confirmPassword: z.string().min(1, '비밀번호 확인을 입력해주세요.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: '비밀번호가 일치하지 않습니다.',
  })

export type SignUpFormValues = z.infer<typeof signUpSchema>

export const signUpDefaultValues: SignUpFormValues = {
  name: '',
  phoneNumber: '',
  email: '',
  password: '',
  confirmPassword: '',
}
