import React, { useState, useEffect, useMemo } from 'react'
import { format, differenceInDays } from 'date-fns'
import { ko } from 'date-fns/locale'
import { ChevronLeft, Info, Calendar, User, Plane } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

import "flag-icons/css/flag-icons.min.css";
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/utils/constants/routes'
import { useTravelCreateStore } from '../../stores/useTravelCreateStore'
import { travelApi } from '../../api/travelsApi'
import { useCountriesQuery } from '../../hooks/useCountriesQuery'
import { TravelBottomButton } from '../../components/TravelBottomButton'
import { cn } from '@/lib/utils'
import { COUNTRY_CONFIG } from '../../constants/countries'

import { useGroupDetailQuery } from '@/features/groups/hooks/useGroupHooks'

export function TravelCreateSummaryPage() {
  const navigate = useNavigate()
  const { groupId: clubId } = useParams<{ groupId: string }>()
  const { name, setName, country, participantIds, startDate, endDate, reset } = useTravelCreateStore()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: apiCountries, isLoading: isCountriesLoading } = useCountriesQuery()
  const { data: clubDetail, isLoading: isClubLoading } = useGroupDetailQuery(clubId || '')

  const isLoading = isCountriesLoading || isClubLoading
  const members = clubDetail?.members || []

  useEffect(() => {
    document.getElementById('main-scroll-area')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const selectedCountryInfo = useMemo(() => {
    if (!apiCountries || !country) return null
    // Find Korean name from COUNTRY_CONFIG matching the code from store
    const koreanName = Object.entries(COUNTRY_CONFIG).find(([_, config]) => config.code === country)?.[0]
    // Find the country in the API-provided list using the Korean name
    return apiCountries.find(c => c.name === koreanName)
  }, [apiCountries, country])

  const countryConfig = useMemo(() => {
    if (!selectedCountryInfo) return null
    return COUNTRY_CONFIG[selectedCountryInfo.name]
  }, [selectedCountryInfo])

  const handleRegister = async () => {
    if (!clubId || !country || !startDate || !endDate || participantIds.length === 0) return
    setIsSubmitting(true)

    try {
      await travelApi.createTravel({
        clubId,
        name,
        country: selectedCountryInfo?.name || '',
        participantIds,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
      })
      navigate(ROUTES.travelCreateSuccess(clubId), { replace: true })
      reset() // Clear store after success
    } catch (error) {
      console.error('Failed to create travel', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <div className="flex flex-col min-h-screen bg-background px-6 pt-6 pb-44 animate-in fade-in slide-in-from-right-4 duration-500">
        <header className="flex items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="mr-3 p-2 -ml-2 rounded-full hover:bg-muted transition-colors outline-none"
          >
            <ChevronLeft className="h-6 w-6 text-foreground" />
          </button>
          <h1 className="text-lg font-bold">여행 등록</h1>
        </header>

        <main className="flex-1 flex flex-col">
          <div className="mb-6">
            <h2 className="text-2xl font-bold leading-tight mb-2 italic bg-clip-text text-transparent bg-linear-to-r from-primary to-orange-400">선택한 여행 정보를<br />확인해 주세요</h2>
            <p className="text-muted-foreground font-medium">입력하신 정보가 맞는지 마지막으로 체크해 보세요.</p>
          </div>

          {isLoading ? (
            <Skeleton className="h-[450px] w-full rounded-[2.5rem]" />
          ) : (
            <div className="bg-card rounded-[2.5rem] overflow-hidden shadow-2xl shadow-black/5 border border-border/50 transition-all duration-500 hover:shadow-primary/5">
              {/* Country Hero Image */}
              <div className="h-44 w-full relative overflow-hidden">
                <img
                  src={countryConfig?.photo}
                  className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
                  alt={selectedCountryInfo?.name}
                />
                <div className="absolute inset-0 bg-linear-to-t from-card via-card/20 to-transparent" />
                <div className="absolute bottom-4 left-6 flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full overflow-hidden border-2 border-white/40 shadow-xl backdrop-blur-md flex items-center justify-center">
                    <span className={`fi fis fi-${countryConfig?.code.toLowerCase()} block h-full w-full object-cover scale-150`} />
                  </div>
                  <div>
                    <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest leading-none mb-1">Destination</p>
                    <h3 className="text-white text-xl font-black drop-shadow-md tracking-tight leading-none">
                      {selectedCountryInfo?.name || '국가 미선택'}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-8">
                <div className="mb-8 group">
                  <p className="text-[10px] text-primary font-black mb-1.5 uppercase tracking-widest opacity-80">여행 이름</p>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="예) 제주도 우정 여행 🌴"
                    className="w-full text-2xl font-black bg-transparent border-0 border-b border-border/40 focus:border-primary focus:ring-0 px-0 pb-3 transition-all placeholder:text-muted-foreground/20 leading-tight"
                  />
                </div>

                <div className="grid grid-cols-1 gap-8">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest opacity-80">참여자</p>
                      <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{participantIds.length}명 참여</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {participantIds.map((pId) => (
                        <div
                          key={pId}
                          className="flex items-center gap-1.5 bg-secondary/50 border border-border/50 py-1.5 px-3 rounded-full transition-all hover:bg-secondary animate-in zoom-in-95 duration-300"
                        >
                          <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center">
                            <User className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-sm font-bold text-foreground">
                            {members.find(m => m.userId === pId)?.name || '...'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="h-px w-full bg-linear-to-r from-transparent via-border/50 to-transparent" />

                  {/* Flight Ticket Style Date Display */}
                  <div>
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest opacity-80 mb-4">여행 일정</p>

                    <div className="relative group/ticket">
                      {/* Ticket Main Card */}
                      <div className="bg-white rounded-3xl border border-primary/10 shadow-sm overflow-hidden transition-all duration-500 hover:shadow-md hover:border-primary/20">
                        <div className="flex items-stretch min-h-[110px]">
                          {/* Departure Side */}
                          <div className="flex-1 p-5 flex flex-col justify-center items-center border-r border-dashed border-border/60 relative">
                            <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tighter mb-1">Departure</p>
                            <div className="flex flex-col items-center">
                              <span className="text-2xl font-black text-foreground leading-none">
                                {startDate ? format(startDate, 'MM.dd') : '--.--'}
                              </span>
                              <span className="text-[10px] font-bold text-muted-foreground mt-1 tracking-tight">
                                {startDate ? format(startDate, 'yyyy (eee)', { locale: ko }) : 'DATE'}
                              </span>
                            </div>

                            {/* Ticket Notch - Top */}
                            <div className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-card border border-primary/5 shadow-inner" />
                            {/* Ticket Notch - Bottom */}
                            <div className="absolute -bottom-3 -right-3 h-6 w-6 rounded-full bg-card border border-primary/5 shadow-inner" />
                          </div>

                          {/* Center - Plane Icon */}
                          <div className="w-16 flex flex-col items-center justify-center relative overflow-hidden bg-primary/5">
                            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-primary/20" />
                            <div className="relative z-10 bg-white p-2 rounded-full shadow-sm border border-primary/10 transform transition-transform duration-700 group-hover/ticket:translate-x-1">
                              <Plane className="h-4 w-4 text-primary fill-primary/10" />
                            </div>
                          </div>

                          {/* Arrival Side */}
                          <div className="flex-1 p-5 flex flex-col justify-center items-center">
                            <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-tighter mb-1">Arrival</p>
                            <div className="flex flex-col items-center">
                              <span className="text-2xl font-black text-foreground leading-none">
                                {endDate ? format(endDate, 'MM.dd') : '--.--'}
                              </span>
                              <span className="text-[10px] font-bold text-muted-foreground mt-1 tracking-tight">
                                {endDate ? format(endDate, 'yyyy (eee)', { locale: ko }) : 'DATE'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Ticket Footer - Duration Tag */}
                        <div className="bg-primary/5 px-6 py-2.5 flex items-center justify-center gap-2 border-t border-primary/5">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                          <p className="text-xs font-black text-primary/80 tracking-tight">
                            {startDate && endDate
                              ? `${differenceInDays(endDate, startDate)}박 ${differenceInDays(endDate, startDate) + 1}일간의 여정`
                              : '일정을 확인해주세요'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-start gap-3 rounded-4xl bg-orange-50/50 border border-orange-100 p-5 shadow-sm">
            <Info className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-orange-800/60 leading-relaxed">
              등록 후에는 여행 기간과 국가를 변경하기 어려우니 신중하게 확인해 주세요!
            </p>
          </div>
        </main>
      </div>

      <TravelBottomButton>
        <Button
          onClick={handleRegister}
          disabled={isSubmitting || !name.trim() || !clubId || !country || !startDate || !endDate || participantIds.length === 0}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-black shadow-lg shadow-primary/30 disabled:opacity-50 transition-all duration-300 active:scale-[0.98]"
        >
          {isSubmitting ? '진행 중...' : '여행 등록하기'}
        </Button>
      </TravelBottomButton>
    </>
  )
}
