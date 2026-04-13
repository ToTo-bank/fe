import { useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useTravelHistoryQuery } from '@/features/travels/hooks/useTravelHistoryQuery'
import { COUNTRY_CONFIG } from '@/features/travels/constants/countries'
import { calculateDateDiff } from '@/utils/date'
import { useGroupDetailQuery } from '@/features/groups/hooks/useGroupHooks'
import { useAdjustmentTransactionsQuery, useAdjustmentResultsQuery } from '@/features/travels/hooks/useAdjustmentQuery'
import 'flag-icons/css/flag-icons.min.css'

import {
  SlideOverview,
  SlideCompanions,
  SlideOurTotal,
  SlideTimeTogether,
  SlideSolidarity,
  SlideStartEnd,
  SlideSmallestAmount,
  SlideLargestAmount,
  SlideAesthetics,
  SlideResolution
} from '@/features/travels/components/recap/RecapSlides'

export function TravelRecapDetailPage() {
  const navigate = useNavigate()
  const { groupId: clubId, travelId } = useParams<{ groupId: string; travelId: string }>()

  const { data: travels, isLoading: isTravelsLoading } = useTravelHistoryQuery(clubId || '')
  const { data: groupDetail, isLoading: isGroupLoading } = useGroupDetailQuery(clubId || '')
  const { data: adjustTx, isLoading: isTxLoading } = useAdjustmentTransactionsQuery(travelId || '')
  const { data: adjustRes, isLoading: isResLoading } = useAdjustmentResultsQuery(travelId || '')

  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentSlide, setCurrentSlide] = useState(0)

  const travel = travels?.find(t => t.travelId === travelId)
  const countryCurrency = travel?.currency || 'KRW'

  // Use raw adjustment data - Filter by local currency only
  const transactions = useMemo(() =>
    (adjustTx?.transactions || []).filter(t => t.currency === countryCurrency),
    [adjustTx, countryCurrency])

  const settlements = adjustRes?.settlements || []
  const totalTripExpense = useMemo(() =>
    transactions.reduce((sum, t) => sum + t.amount, 0),
    [transactions])

  const leaderUserId = adjustRes?.leaderUserId || ''

  // Derived metrics
  const oldestTx = useMemo(() => [...transactions].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()), [transactions])

  const mostFrequentHour = useMemo(() => {
    if (!transactions.length) return 0
    const hours = transactions.map(t => new Date(t.createdAt).getHours())
    const counts = hours.reduce((acc, h) => { acc[h] = (acc[h] || 0) + 1; return acc }, {} as Record<number, number>)
    return Number(Object.keys(counts).reduce((a, b) => counts[Number(a)] > counts[Number(b)] ? a : b))
  }, [transactions])
  const ampm = mostFrequentHour >= 12 ? '오후' : '오전'
  const displayHour = mostFrequentHour % 12 || 12

  const unityScore = useMemo(() => {
    if (!transactions.length || !settlements.length) return 100
    const totalMembers = settlements.length
    const allTogetherCount = transactions.filter(t => t.participantIds.length === totalMembers).length
    return Math.round((allTogetherCount / transactions.length) * 100)
  }, [transactions, settlements])

  const firstFranchise = oldestTx[0]?.franchiseName || '시작점'
  const lastFranchise = oldestTx[oldestTx.length - 1]?.franchiseName || '종착점'

  const minTx = useMemo(() => [...transactions].sort((a, b) => a.amount - b.amount)[0], [transactions])
  const maxTx = useMemo(() => [...transactions].sort((a, b) => b.amount - a.amount)[0], [transactions])

  const leaderUserName = settlements.find(s => s.userId === leaderUserId)?.userName || '모임장'

  if (isTravelsLoading || isGroupLoading || isTxLoading || isResLoading) {
    return <div className="h-screen w-full bg-[#f8fafc] animate-pulse" />
  }

  const countryPhoto = travel ? (COUNTRY_CONFIG[travel.country]?.photo || '') : ''
  const countryCode = travel ? (COUNTRY_CONFIG[travel.country]?.code || 'UN') : 'UN'
  const travelName = travel?.name || '아카이브'
  const duration = travel ? calculateDateDiff(travel.startDate, travel.endDate) + 1 : 0
  const groupName = groupDetail?.name || '모임'

  // Use settlements length for accurate trip participants if settlement exist
  const membersCount = settlements.length || groupDetail?.members?.length || 0

  const handleScroll = () => {
    if (scrollRef.current) {
      const slide = Math.round(scrollRef.current.scrollLeft / scrollRef.current.offsetWidth)
      setCurrentSlide(slide)
    }
  }

  const slidesCount = 10;
  const slideIndices = Array.from({ length: slidesCount }, (_, i) => i)

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-purple-100/50 blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full pt-14 px-5 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-slate-700 active:scale-95 transition-transform"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 w-full flex overflow-x-auto snap-x snap-mandatory scrollbar-hide items-center pb-20 pt-4"
        style={{ scrollBehavior: 'smooth' }}
      >
        <SlideOverview
          countryPhoto={countryPhoto}
          countryCode={countryCode}
          travelCountry={travel?.country}
          travelName={travelName}
          groupName={groupName}
          duration={duration}
          startDate={travel?.startDate}
          endDate={travel?.endDate}
        />
        <SlideCompanions
          membersCount={membersCount}
          travelCountry={travel?.country}
          txCount={transactions.length}
        />
        <SlideOurTotal
          txCount={transactions.length}
          totalTripExpense={totalTripExpense}
          currency={countryCurrency}
        />
        <SlideTimeTogether
          ampm={ampm}
          displayHour={displayHour}
        />
        <SlideSolidarity
          unityScore={unityScore}
        />
        <SlideStartEnd
          firstFranchise={firstFranchise}
          lastFranchise={lastFranchise}
        />
        <SlideSmallestAmount
          amount={minTx?.amount}
          franchiseName={minTx?.franchiseName}
          currency={countryCurrency}
        />
        <SlideLargestAmount
          amount={maxTx?.amount}
          franchiseName={maxTx?.franchiseName}
          currency={countryCurrency}
        />
        <SlideAesthetics
          leaderUserName={leaderUserName}
        />
        <SlideResolution />
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 px-4 py-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-white/50 max-w-[90%] overflow-x-auto scrollbar-hide">
        {slideIndices.map((idx) => (
          <div
            key={idx}
            onClick={() => {
              if (scrollRef.current) {
                const child = scrollRef.current.children[idx] as HTMLElement;
                if (child) {
                  scrollRef.current.scrollTo({
                    left: child.offsetLeft,
                    behavior: 'smooth'
                  })
                }
              }
            }}
            className={`h-2 shrink-0 rounded-full transition-all duration-300 cursor-pointer ${currentSlide === idx ? 'w-6 bg-slate-800' : 'w-2 bg-slate-200 hover:bg-slate-300'
              }`}
          />
        ))}
      </div>
    </div>
  )
}

