import React, { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, Search, Check } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

import "flag-icons/css/flag-icons.min.css";
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ROUTES } from '@/utils/constants/routes'
import { useTravelCreateStore } from '../../stores/useTravelCreateStore'
import { useCountriesQuery } from '../../hooks/useCountriesQuery'
import { cn } from '@/lib/utils'
import { TravelBottomButton } from '../../components/TravelBottomButton'

import { COUNTRY_CONFIG } from '../../constants/countries'

export function TravelCreateDestinationPage() {
  const navigate = useNavigate()
  const { groupId } = useParams<{ groupId: string }>()
  const { country, setCountry } = useTravelCreateStore()
  const [searchQuery, setSearchQuery] = useState('')

  const { data: apiCountries = [], isLoading } = useCountriesQuery()

  useEffect(() => {
    document.getElementById('main-scroll-area')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const filteredCountries = useMemo(() => {
    if (!apiCountries) return []
    return apiCountries.filter(
      (c) => c.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [apiCountries, searchQuery])

  const handleNext = () => {
    if (groupId && country) {
      navigate(ROUTES.travelCreateMembers(groupId))
    }
  }

  return (
    <>
      <div className="flex flex-col min-h-screen bg-background px-6 pt-6 pb-44 animate-in fade-in slide-in-from-bottom-4 duration-500">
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
          <h2 className="text-2xl font-bold leading-tight mb-2 italic bg-clip-text text-transparent bg-linear-to-r from-primary to-orange-400">어디로 떠나시나요?</h2>
          <p className="text-muted-foreground">여행하실 국가를 선택해 주세요.</p>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="국가 검색"
            className="pl-11 h-12 rounded-2xl border-border bg-card shadow-sm text-base focus-visible:ring-primary/30"
          />
        </div>

        <div className="flex flex-col gap-4">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-3xl" />
            ))
          ) : (
            filteredCountries.map((c) => {
              const config = COUNTRY_CONFIG[c.name] || { code: 'unknown', photo: '' }
              const isSelected = country === config.code

              return (
                <button
                  key={c.name}
                  onClick={() => setCountry(config.code)}
                  className={cn(
                    "group relative h-28 w-full overflow-hidden rounded-3xl border transition-all duration-500 text-left outline-none isolation-isolate",
                    isSelected
                      ? "border-primary bg-primary/5 shadow-lg shadow-primary/10 scale-[1.02]"
                      : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                  )}
                  style={{ transform: 'translateZ(0)' }}
                >
                  {/* Content Container */}
                  <div className="relative h-full flex items-center justify-between z-10">
                    <div className="pl-6 flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-border shadow-sm flex items-center justify-center bg-background shrink-0 transition-transform duration-500 group-hover:scale-105">
                        <span className={`fi fis fi-${config.code.toLowerCase()} block h-full w-full object-cover scale-150`} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-foreground text-lg tracking-tight">{c.name}</h3>
                          <span className="text-muted-foreground/60 text-[10px] font-bold uppercase tracking-widest">{config.code}</span>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                          <span className="opacity-70">통화</span>
                          <span className="text-primary font-bold px-1.5 py-0.5 rounded-md bg-primary/10 tracking-wide">{c.currency}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pr-6 z-20">
                      <div className={cn(
                        "h-8 w-8 rounded-full flex items-center justify-center transition-all duration-500 backdrop-blur-md",
                        isSelected
                          ? "bg-primary text-primary-foreground scale-110 shadow-lg"
                          : "bg-muted border border-border group-hover:border-primary/30"
                      )}>
                        {isSelected ? (
                          <Check className="h-5 w-5 animate-in zoom-in-50 duration-500" strokeWidth={3} />
                        ) : (
                          <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40 transition-transform duration-500 group-hover:scale-125" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic Photo Side (Right side only) */}
                  <div className="absolute top-0 right-0 bottom-0 w-1/2 overflow-hidden pointer-events-none rounded-r-3xl">
                    <img
                      src={config.photo}
                      alt=""
                      className={cn(
                        "h-full w-full object-cover transition-transform duration-1000 rounded-r-3xl",
                        isSelected ? "scale-110" : "group-hover:scale-105"
                      )}
                    />
                    {/* Gradient to blend photo into card background */}
                    <div className={cn(
                      "absolute inset-0 bg-linear-to-r from-card via-card/40 to-transparent transition-colors duration-500",
                      isSelected && "from-primary/5"
                    )} />
                    {/* Darker overlay on the very right for contrast if needed, but keeping it light for premium feel */}
                    <div className="absolute inset-y-0 right-0 w-1/4 bg-linear-to-l from-black/5 to-transparent" />
                  </div>
                </button>
              )
            })
          )}
        </div>
      </main>
      </div>

      <TravelBottomButton>
        <Button
          onClick={handleNext}
          disabled={!country}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/30 disabled:opacity-50 transition-all duration-300"
        >
          다음 <span className="ml-2">→</span>
        </Button>
      </TravelBottomButton>
    </>
  )
}
