import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ScreenHeader } from '@/components/common/ScreenHeader'
import { BottomTabNav } from '@/components/navigation/BottomTabNav'
import { RecapGlobe } from '@/features/travels/components/recap/RecapGlobe'
import { CountryTripPopup } from '@/features/travels/components/recap/CountryTripPopup'
import { useTravelHistoryQuery } from '@/features/travels/hooks/useTravelHistoryQuery'
import { ROUTES } from '@/utils/constants/routes'
import { Globe, Plane } from 'lucide-react'
import { calculateDateDiff } from '@/utils/date'
import { COUNTRY_CONFIG } from '@/features/travels/constants/countries'
import { useGroupDetailQuery } from '@/features/groups/hooks/useGroupHooks'

export function GroupRecapPage() {
  const navigate = useNavigate()
  const { groupId: clubId } = useParams<{ groupId: string }>()
  const { data: travels, isLoading } = useTravelHistoryQuery(clubId || '')

  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)

  const { data: groupDetail, isLoading: isGroupLoading } = useGroupDetailQuery(clubId || '')

  // Calculate generic stats
  const stats = useMemo(() => {
    if (!travels) return { countries: 0, days: 0 }

    // Unique countries
    const uniqueCountries = new Set(travels.map(t => t.country))

    // Total days calculation
    const totalDays = travels.reduce((sum, t) => {
      const days = calculateDateDiff(t.startDate, t.endDate)
      return sum + (days + 1)
    }, 0)

    return {
      countries: uniqueCountries.size,
      days: totalDays
    }
  }, [travels])

  if (isLoading || isGroupLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-background pb-20">
        <ScreenHeader title="회상" onBack={() => navigate(-1)} />
        <div className="flex flex-col items-center justify-center flex-1 h-[60vh] animate-pulse">
          <div className="h-64 w-64 rounded-full bg-muted/40" />
        </div>
        <BottomTabNav />
      </div>
    )
  }

  const handleCountryClick = (country: string) => {
    setSelectedCountry(country)
  }

  // Sorted Travels
  const sortedTravels = [...(travels || [])].sort(
    (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
  )

  const recentHighlights = sortedTravels.slice(0, 3)
  const previousJourneys = sortedTravels

  // Use real group name if available
  const archiveTitle = groupDetail?.name ? `${groupDetail.name}의 기록` : "여행 아카이브"

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] pb-24 overflow-x-hidden scrollbar-hide w-full">
      <ScreenHeader title="여행 회상" onBack={() => navigate(-1)} />

      {/* Main Container - 3D Globe */}
      <div className="relative w-full pt-4 pb-8 flex flex-col items-center">
        <h1 className="text-2xl font-black text-foreground z-10 mt-1">
          {archiveTitle}
        </h1>

        <div className="w-full -mt-4 relative">
          <RecapGlobe travels={travels || []} onCountryClick={handleCountryClick} />
        </div>
      </div>

      {/* Stats Section */}
      <div className="px-5 grid grid-cols-2 gap-4 -mt-4 z-10 mb-8 w-full max-w-full">
        <div className="bg-white rounded-[24px] p-5 shadow-xs border border-black/5">
          <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center mb-3 text-blue-500">
            <Globe className="h-4 w-4" />
          </div>
          <p className="text-2xl font-bold text-foreground tracking-tight">{stats.countries}</p>
          <p className="text-xs font-semibold text-muted-foreground mt-1">다녀온 나라</p>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-xs border border-black/5">
          <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center mb-3 text-blue-500">
            <Plane className="h-4 w-4" />
          </div>
          <p className="text-2xl font-bold text-foreground tracking-tight">{stats.days}</p>
          <p className="text-xs font-semibold text-muted-foreground mt-1">총 여행 일수</p>
        </div>
      </div>

      {/* Recent Highlights Section */}
      <div className="w-full mb-8">
        <div className="flex items-center justify-between px-5 mb-4">
          <h2 className="text-[17px] font-bold text-foreground">최근 여행 기록</h2>
          <button className="text-[13px] font-medium text-blue-500 hover:text-blue-600 transition-colors">모두 보기</button>
        </div>

        <div className="flex overflow-x-auto gap-4 px-5 snap-x snap-mandatory scrollbar-hide pb-2">
          {recentHighlights.map(travel => {
            const countryPhoto = COUNTRY_CONFIG[travel.country]?.photo || ''
            return (
              <div
                key={travel.travelId}
                onClick={() => navigate(ROUTES.groupRecapDetail(clubId || '', travel.travelId))}
                className="relative snap-start shrink-0 w-[280px] h-[280px] rounded-[28px] overflow-hidden shadow-sm cursor-pointer active:scale-[0.98] transition-all bg-card border border-border/20"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform hover:scale-105 duration-700"
                  style={{ backgroundImage: `url(${countryPhoto})` }}
                />
                <div className="absolute inset-0 bg-linear-to-b from-black/0 via-black/10 to-black/70" />

                <div className="absolute inset-0 p-6 flex flex-col justify-end">
                  <div className="flex gap-2 mb-3">
                    <span className="bg-white/20 backdrop-blur-md text-white text-[11px] font-semibold px-3 py-1.5 rounded-full tracking-wide">
                      {travel.startDate.substring(0, 4)}년
                    </span>
                    <span className="bg-blue-500/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1.5 rounded-full tracking-wide">
                      {travel.country}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white leading-tight">
                    {travel.name}
                  </h3>
                </div>
              </div>
            )
          })}
          {recentHighlights.length === 0 && (
            <div className="w-full text-center py-10 bg-white/50 rounded-[28px] border border-dashed border-border text-sm text-muted-foreground">
              다녀온 여행이 아직 없습니다.
            </div>
          )}
        </div>
      </div>

      {/* Previous Journeys Section */}
      <div className="px-5 w-full">
        <h2 className="text-[17px] font-bold text-foreground mb-4">지난 여정</h2>
        <div className="grid grid-cols-2 gap-3">
          {previousJourneys.map(travel => {
            const countryPhoto = COUNTRY_CONFIG[travel.country]?.photo || ''
            return (
              <div
                key={travel.travelId}
                className="relative h-[150px] rounded-[24px] overflow-hidden shadow-xs bg-card cursor-pointer active:scale-[0.98] transition-all"
                onClick={() => handleCountryClick(travel.country)}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${countryPhoto})` }}
                />
                <div className="absolute inset-0 bg-black/40" />

                <div className="absolute bottom-0 left-0 p-4 w-full">
                  <p className="text-white font-bold text-[14px] tracking-tight truncate">{travel.country}</p>
                  <p className="text-white/80 text-[11px] font-medium tracking-wide mt-0.5">
                    {calculateDateDiff(travel.startDate, travel.endDate) + 1}일 · {travel.startDate.substring(0, 4)}년
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <BottomTabNav />

      {/* Country Modal Overlay */}
      <CountryTripPopup
        country={selectedCountry}
        travels={travels || []}
        clubId={clubId || ''}
        onClose={() => setSelectedCountry(null)}
      />
    </div>
  )
}

