import { create } from 'zustand'

interface TravelCreateState {
  name: string
  country: string | null
  participantIds: string[]
  startDate: Date | null
  endDate: Date | null
  setName: (name: string) => void
  setCountry: (country: string | null) => void
  setParticipantIds: (participantIds: string[]) => void
  setDates: (startDate: Date | null, endDate: Date | null) => void
  reset: () => void
}

export const useTravelCreateStore = create<TravelCreateState>((set) => ({
  name: '',
  country: null,
  participantIds: [],
  startDate: null,
  endDate: null,
  setName: (name) => set({ name }),
  setCountry: (country) => set({ country }),
  setParticipantIds: (participantIds) => set({ participantIds }),
  setDates: (startDate, endDate) => set({ startDate, endDate }),
  reset: () => set({ name: '', country: null, participantIds: [], startDate: null, endDate: null }),
}))
