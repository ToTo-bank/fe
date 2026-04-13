import { z } from 'zod'

export const destinationSchema = z.object({
  country: z.string().min(1, '국가를 선택해 주세요.'),
})

export type DestinationValues = z.infer<typeof destinationSchema>

export const membersSchema = z.object({
  memberIds: z.array(z.string()).min(1, '여행 참여 인원을 선택해 주세요.'),
})

export type MembersValues = z.infer<typeof membersSchema>

export const datesSchema = z.object({
  startDate: z.date({
    required_error: '여행 시작일을 선택해 주세요.',
  }),
  endDate: z.date({
    required_error: '여행 종료일을 선택해 주세요.',
  }),
}).refine((data) => data.endDate >= data.startDate, {
  message: '종료일은 시작일보다 빠를 수 없습니다.',
  path: ['endDate'],
})

export type DatesValues = z.infer<typeof datesSchema>
