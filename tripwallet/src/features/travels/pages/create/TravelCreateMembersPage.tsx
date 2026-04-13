import React, { useState, useEffect } from 'react'
import { ChevronLeft, Check, Crown } from 'lucide-react'

import { useNavigate, useParams } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/utils/constants/routes'
import { useTravelCreateStore } from '../../stores/useTravelCreateStore'
import { TravelBottomButton } from '../../components/TravelBottomButton'
import { cn } from '@/lib/utils'

import { useGroupDetailQuery } from '@/features/groups/hooks/useGroupHooks'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { Skeleton } from '@/components/ui/skeleton'

export function TravelCreateMembersPage() {
  const navigate = useNavigate()
  const { groupId } = useParams<{ groupId: string }>()
  const { participantIds, setParticipantIds } = useTravelCreateStore()
  const user = useAuthStore(state => state.user)

  const { data: clubDetail, isLoading, isError } = useGroupDetailQuery(groupId || '')
  const members = clubDetail?.members || []

  useEffect(() => {
    document.getElementById('main-scroll-area')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const toggleMember = (id: string) => {
    if (participantIds.includes(id)) {
      setParticipantIds(participantIds.filter(pId => pId !== id))
    } else {
      // In a real app, we might want to allow more members, 
      // keeping the 6-member limit for now if it's still a requirement
      if (participantIds.length >= 6) return
      setParticipantIds([...participantIds, id])
    }
  }

  const handleNext = () => {
    if (groupId && participantIds.length > 0) {
      navigate(ROUTES.travelCreateDates(groupId))
    }
  }

  // Auto-select the current user initially if empty
  useEffect(() => {
    if (members.length > 0 && participantIds.length === 0 && user) {
      // Try to find "Me" in the member list by name/email if possible
      // For now, let's just use the first member if we can't definitively find "Me"
      // or if the member list from API includes me, we should probably auto-select.
      
      // If we want to auto-select the leader (first member) or "Me":
      // const me = members.find(m => m.name === user.name)
      // if (me) setParticipantIds([me.userId])
    }
  }, [members, user, participantIds.length, setParticipantIds])

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-full bg-background px-6 pt-6 pb-44 animate-in fade-in duration-500">
        <header className="flex items-center mb-6">
          <Skeleton className="h-10 w-10 rounded-full mr-3" />
          <Skeleton className="h-6 w-32" />
        </header>
        <div className="mb-6">
          <Skeleton className="h-10 w-48 mb-2" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-40 rounded-4xl" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full bg-background px-6">
        <p className="text-muted-foreground mb-4">모임원 정보를 불러오지 못했습니다.</p>
        <Button onClick={() => navigate(-1)}>뒤로 가기</Button>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col min-h-full bg-background px-6 pt-6 pb-44 animate-in fade-in slide-in-from-right-4 duration-500">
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
            <h2 className="text-2xl font-bold leading-tight mb-2">누구누구 가나요?</h2>
            <p className="text-muted-foreground">여행 참여 인원을 클릭해 주세요.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {members.map((m) => {
              const isSelected = participantIds.includes(m.userId)
              const isLeader = m.isLeader
              const isMe = user?.name === m.name // Simple matching by name as fallback

              return (
                <button
                  key={m.userId}
                  onClick={() => toggleMember(m.userId)}
                  className={cn(
                    "relative flex flex-col items-center p-6 rounded-4xl border transition-all duration-300 transform active:scale-95",
                    isSelected ? "bg-primary/5 border-primary shadow-md ring-1 ring-primary/10" : "bg-card border-transparent hover:border-muted-foreground/10"
                  )}
                >
                  <div className={cn(
                    "absolute top-4 right-4 h-6 w-6 rounded-full flex items-center justify-center transition-all duration-300",
                    isSelected ? "bg-primary text-primary-foreground scale-100" : "bg-muted text-muted-foreground scale-0"
                  )}>
                    <Check className="h-4 w-4" strokeWidth={3} />
                  </div>
                  <div className={cn(
                    "relative h-18 w-18 rounded-full flex items-center justify-center mb-4 transition-all duration-300",
                    isSelected ? "scale-105" : "scale-100"
                  )}>
                    <div className={cn(
                      "h-16 w-16 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                      isSelected ? "border-primary bg-primary/10" : "border-muted bg-secondary"
                    )}>
                      <svg className={cn("h-8 w-8 transition-colors", isSelected ? "text-primary" : "text-muted-foreground")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    </div>
                    {isLeader && (
                      <div className="absolute -top-1 -right-1 bg-[#FFB800] text-white p-1.5 rounded-full border-2 border-white shadow-sm animate-in zoom-in duration-500">
                        <Crown className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold mb-2 transition-colors",
                    isLeader ? 'bg-primary text-primary-foreground' : 'bg-muted/80 text-muted-foreground'
                  )}>
                    {isLeader ? '모임장' : '모임원'}
                  </div>
                  <div className="font-bold text-foreground">
                    {m.name}
                    {isMe && <span className="ml-1 text-[10px] text-primary">(나)</span>}
                  </div>
                </button>
              )
            })}
          </div>
        </main>
      </div>

      <TravelBottomButton>
        <Button
          onClick={handleNext}
          disabled={participantIds.length === 0}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
        >
          다음
        </Button>
      </TravelBottomButton>
    </>
  )
}
