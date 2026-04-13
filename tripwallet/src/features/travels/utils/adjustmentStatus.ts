import type { AdjustmentStatus } from '../types/travelHistory'

export function normalizeAdjustmentStatus(status: string | null | undefined): AdjustmentStatus | string {
  const normalized = status?.trim().toUpperCase()

  if (normalized === 'DRAFT' || normalized === 'IN_PROGRESS' || normalized === 'COMPLETED') {
    return normalized
  }

  return status ?? ''
}

export function isDraftAdjustmentStatus(status: string | null | undefined) {
  return normalizeAdjustmentStatus(status) === 'DRAFT'
}

export function isInProgressAdjustmentStatus(status: string | null | undefined) {
  return normalizeAdjustmentStatus(status) === 'IN_PROGRESS'
}

export function isCompletedAdjustmentStatus(status: string | null | undefined) {
  return normalizeAdjustmentStatus(status) === 'COMPLETED'
}
