import { TravelHistoryResponse } from '@/features/travels/types'
import { COUNTRY_CONFIG } from '@/features/travels/constants/countries'
import { X, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants/routes'
import 'flag-icons/css/flag-icons.min.css'

interface CountryTripPopupProps {
  country: string | null
  travels: TravelHistoryResponse[]
  clubId: string
  onClose: () => void
}

export function CountryTripPopup({ country, travels, clubId, onClose }: CountryTripPopupProps) {
  const navigate = useNavigate()

  if (!country) return null

  const countryTravels = travels
    .filter((t) => t.country === country)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())

  const countryPhoto = COUNTRY_CONFIG[country]?.photo || ''
  const countryCode = COUNTRY_CONFIG[country]?.code || 'UN'

  // Fallbacks
  const region = "여행지"

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 p-5 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-[380px] max-h-[80vh] flex-col overflow-hidden rounded-[32px] bg-white shadow-2xl animate-in zoom-in-95 duration-200">

        {/* Top Header Cover */}
        <div className="relative h-[200px] w-full shrink-0">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${countryPhoto})` }}
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/40 active:scale-95"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white shadow-md p-0.5 border-2 border-white">
              <span className={`fi fis fi-${countryCode.toLowerCase()} block h-4 w-12 rounded-sm bg-cover! bg-center!`} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{country}</h2>
              <p className="text-[11px] font-semibold tracking-wider text-white/80 mt-0.5">{region}</p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex flex-col p-6 overflow-y-auto scrollbar-hide flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-foreground">진행된 여행</h3>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-500">
              {countryTravels.length}건의 기록
            </span>
          </div>

          <div className="space-y-3 pb-2">
            {countryTravels.map((travel) => (
              <div
                key={travel.travelId}
                className="flex flex-col rounded-3xl bg-[#f8fafc] p-4 border border-border/40"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-14 w-14 shrink-0 rounded-full overflow-hidden shadow-[0_4px_10px_rgba(0,0,0,0.05)] bg-blue-50 flex items-center justify-center">
                    <img src={COUNTRY_CONFIG[travel.country]?.photo} alt={travel.country} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-foreground text-[15px] leading-tight mb-1">{travel.name}</h4>
                    <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      {travel.startDate.substring(0, 7).replace('-', '.')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pl-1">
                  <div className="flex -space-x-2">
                    <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-200"></div>
                    <div className="h-7 w-7 rounded-full border-2 border-white bg-slate-300"></div>
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-bold text-muted-foreground z-10">
                      +4
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      navigate(ROUTES.groupRecapDetail(clubId, travel.travelId));
                    }}
                    className="rounded-full bg-blue-100/50 text-blue-600 px-4 py-2 text-[13px] font-semibold hover:bg-blue-100 active:scale-95 transition-all"
                  >
                    상세 보기
                  </button>
                </div>
              </div>
            ))}
            {countryTravels.length === 0 && (
              <div className="text-center py-8 text-sm font-medium text-muted-foreground bg-[#f8fafc] rounded-3xl border border-border/40">
                기록된 여행이 없습니다.
              </div>
            )}
          </div>
        </div>



      </div>
    </div>
  )
}
