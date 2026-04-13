import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import {
  deleteGroupDuesSetup,
  getGroupDuesSetup,
  submitGroupDuesSetup,
} from '@/features/groups/api/groupDuesApi'
import { DuesAmountStep } from '@/features/groups/components/dues/DuesAmountStep'
import {
  type DuesCycle,
  DuesScheduleStep,
  getDuesCycleLabel,
} from '@/features/groups/components/dues/DuesScheduleStep'
import { ROUTES } from '@/utils/constants/routes'

type DuesSetupStep = 'amount' | 'schedule'

function formatAmount(value: string) {
  if (!value) {
    return ''
  }

  return Number(value).toLocaleString('ko-KR')
}

function normalizeAmount(value: string) {
  const digitsOnly = value.replace(/\D/g, '').slice(0, 12)
  return digitsOnly.replace(/^0+(?=\d)/, '')
}

function getCurrentMonthLabel() {
  return `${new Date().getMonth() + 1}월`
}

function getStartMessage(cycle: DuesCycle) {
  return `${getCurrentMonthLabel()}부터 시작해요. 매달 ${getDuesCycleLabel(cycle)}에 회비를 모아요.`
}

export function DuesSetupPage() {
  const navigate = useNavigate()
  const { groupId: clubId = '1' } = useParams<{ groupId: string }>()
  const [step, setStep] = useState<DuesSetupStep>('amount')
  const [amount, setAmount] = useState('')
  const [cycle, setCycle] = useState<DuesCycle>('day_1')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasExistingSetup, setHasExistingSetup] = useState(false)

  useEffect(() => {
    let isMounted = true

    const loadExistingSetup = async () => {
      try {
        const existingSetup = await getGroupDuesSetup(clubId)
        if (!existingSetup || !isMounted) {
          return
        }

        setHasExistingSetup(true)
        setAmount(String(existingSetup.amount))
        setCycle(existingSetup.cycle)
      } catch (error) {
        console.error('Failed to fetch group dues setup:', error)
      }
    }

    void loadExistingSetup()

    return () => {
      isMounted = false
    }
  }, [clubId])

  const amountDisplay = useMemo(() => formatAmount(amount), [amount])
  const canGoNext = amount.length > 0
  const startMessage = useMemo(() => getStartMessage(cycle), [cycle])
  const isAmountStep = step === 'amount'

  const handleBack = () => {
    if (isAmountStep) {
      navigate(-1)
      return
    }

    setStep('amount')
  }

  const handleNext = () => {
    if (!canGoNext) {
      return
    }

    setStep('schedule')
  }

  const handleSubmit = async () => {
    if (!amount || isSubmitting) {
      return
    }

    setIsSubmitting(true)

    try {
      if (hasExistingSetup) {
        await deleteGroupDuesSetup(clubId)
      }

      await submitGroupDuesSetup({
        clubId,
        amount: Number(amount),
        cycle,
      })

      toast.success('회비 등록이 완료되었습니다.')
      navigate(ROUTES.groupDues(clubId), { replace: true })
    } catch (error) {
      console.error('Failed to submit dues setup:', error)
      toast.error(error instanceof Error ? error.message : '회비 등록 중 문제가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader title="회비 등록" onBack={handleBack} />

      <main className="space-y-8 px-5 pt-3">
        {isAmountStep ? (
          <DuesAmountStep
            amountDisplay={amountDisplay}
            onAmountChange={(value) => setAmount(normalizeAmount(value))}
          />
        ) : (
          <DuesScheduleStep
            cycle={cycle}
            onCycleChange={setCycle}
            startMessage={startMessage}
            amountDisplay={amountDisplay}
          />
        )}

        <div className="sticky bottom-0 -mx-5 bg-background/95 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 backdrop-blur-sm">
          <Button
            type="button"
            onClick={isAmountStep ? handleNext : () => void handleSubmit()}
            disabled={isAmountStep ? !canGoNext : isSubmitting}
            className="h-14 w-full rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
          >
            {isAmountStep ? '다음' : isSubmitting ? '등록 중...' : '등록하기'}
          </Button>
        </div>
      </main>
    </div>
  )
}
