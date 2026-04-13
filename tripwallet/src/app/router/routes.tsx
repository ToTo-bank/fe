import type { ReactElement } from 'react'
import { Navigate, createBrowserRouter } from 'react-router-dom'

import { LoginPage } from '@/features/auth/pages/LoginPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { CurrencyDetailPage } from '@/features/exchange/pages/CurrencyDetailPage'
import { ExchangeFormPage } from '@/features/exchange/pages/ExchangeFormPage'
import { ExchangeRatesPage } from '@/features/exchange/pages/ExchangeRatesPage'
import { ExchangeReservationDetailPage } from '@/features/exchange/pages/ExchangeReservationDetailPage'
import { ExchangeReservationListPage } from '@/features/exchange/pages/ExchangeReservationListPage'
import { TargetRateReservationPasswordPage } from '@/features/exchange/pages/TargetRateReservationPasswordPage'
import { ExchangeReservationResultPage } from '@/features/exchange/pages/ExchangeReservationResultPage'
import { TargetRateReservationPage } from '@/features/exchange/pages/TargetRateReservationPage'
import { GroupAccountPage } from '@/features/groups/pages/detail/GroupAccountPage'
import { GroupAccountHistoryPage } from '@/features/groups/pages/detail/GroupAccountHistoryPage'
import { GroupDetailPage } from '@/features/groups/pages/detail/GroupDetailPage'
import { GroupDuesPage } from '@/features/groups/pages/dues/GroupDuesPage'
import { DuesSetupPage } from '@/features/groups/pages/dues/DuesSetupPage'
import { GroupMembersPage } from '@/features/groups/pages/detail/GroupMembersPage'
import { GroupCreatePage } from '@/features/groups/pages/create/GroupCreatePage'
import { GroupCreateSuccessPage } from '@/features/groups/pages/create/GroupCreateSuccessPage'
import { InviteCodePage } from '@/features/groups/pages/invite/InviteCodePage'
import { GroupJoinPage } from '@/features/groups/pages/invite/GroupJoinPage'
import { InviteLinkPage } from '@/features/groups/pages/invite/InviteLinkPage'
import { GroupsPage } from '@/features/groups/pages/list/GroupsPage'
import { GroupSettlementPage } from '@/features/groups/pages/detail/GroupSettlementPage'
import { GroupSettlementResultPage } from '@/features/groups/pages/detail/GroupSettlementResultPage'
import { GroupCardIssuePage } from '@/features/groups/pages/card/GroupCardIssuePage'
import { GroupCardManagePage } from '@/features/groups/pages/card/GroupCardManagePage'
import { HomePage } from '@/features/home/pages/HomePage'
import { AccountCreateIntroPage } from '@/features/accounts/pages/AccountCreateIntroPage'
import { AccountCreatePinPage } from '@/features/accounts/pages/AccountCreatePinPage'
import { AccountCreateSuccessPage } from '@/features/accounts/pages/AccountCreateSuccessPage'
import { AccountMainPage } from '@/features/accounts/pages/AccountMainPage'
import { AccountHistoryPage } from '@/features/accounts/pages/AccountHistoryPage'
import { TravelCreateDestinationPage } from '@/features/travels/pages/create/TravelCreateDestinationPage'
import { TravelCreateMembersPage } from '@/features/travels/pages/create/TravelCreateMembersPage'
import { TravelCreateDatePage } from '@/features/travels/pages/create/TravelCreateDatePage'
import { TravelCreateSummaryPage } from '@/features/travels/pages/create/TravelCreateSummaryPage'
import { TravelCreateSuccessPage } from '@/features/travels/pages/create/TravelCreateSuccessPage'
import { TravelHistoryPage } from '@/features/travels/pages/history/TravelHistoryPage'
import { GroupRecapPage } from '@/features/travels/pages/recap/GroupRecapPage'
import { TravelRecapDetailPage } from '@/features/travels/pages/recap/TravelRecapDetailPage'
import { MobileLayout } from '@/layouts/MobileLayout'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OfflinePage } from '@/pages/OfflinePage'
import { ROUTES } from '@/utils/constants/routes'

function RequireAuth({ children }: { children: ReactElement }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAuthReady = useAuthStore((state) => state.isAuthReady)

  if (!isAuthReady) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace />
  }

  return children
}

function RedirectIfAuth({ children }: { children: ReactElement }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAuthReady = useAuthStore((state) => state.isAuthReady)

  if (!isAuthReady) {
    return null
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.home} replace />
  }

  return children
}

export const appRouter = createBrowserRouter([
  {
    path: '/signup',
    element: (
      <RedirectIfAuth>
        <SignUpPage />
      </RedirectIfAuth>
    ),
  },
  {
    path: '/login',
    element: (
      <RedirectIfAuth>
        <LoginPage />
      </RedirectIfAuth>
    ),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <MobileLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      { path: 'home', element: <HomePage /> },
      { path: 'groups', element: <GroupsPage /> },
      { path: 'groups/create', element: <GroupCreatePage /> },
      { path: 'groups/create/success', element: <GroupCreateSuccessPage /> },
      { path: 'groups/:groupId', element: <GroupDetailPage /> },
      { path: 'groups/:groupId/members', element: <GroupMembersPage /> },
      { path: 'groups/:groupId/join', element: <GroupJoinPage /> },
      { path: 'groups/:groupId/invite/code', element: <InviteCodePage /> },
      { path: 'groups/:groupId/invite/link', element: <InviteLinkPage /> },
      { path: 'groups/:groupId/dues', element: <GroupDuesPage /> },
      { path: 'groups/:groupId/dues/setup', element: <DuesSetupPage /> },
      { path: 'groups/:groupId/account', element: <GroupAccountPage /> },
      { path: 'groups/:groupId/account/history', element: <GroupAccountHistoryPage /> },
      { path: 'groups/:groupId/card', element: <GroupCardManagePage /> },
      { path: 'groups/:groupId/card/issue', element: <GroupCardIssuePage /> },
      { path: 'groups/:groupId/settlement', element: <GroupSettlementPage /> },
      { path: 'groups/:groupId/settlement/result', element: <GroupSettlementResultPage /> },
      { path: 'exchange', element: <ExchangeRatesPage /> },
      { path: 'exchange/reservations', element: <ExchangeReservationListPage /> },
      { path: 'exchange/reservations/new', element: <TargetRateReservationPage /> },
      { path: 'exchange/reservations/new/password', element: <TargetRateReservationPasswordPage /> },
      { path: 'exchange/reservations/:reservationId', element: <ExchangeReservationDetailPage /> },
      { path: 'exchange/reservations/:reservationId/result', element: <ExchangeReservationResultPage /> },
      { path: 'exchange/:currencyCode', element: <CurrencyDetailPage /> },
      { path: 'exchange/:currencyCode/form', element: <ExchangeFormPage /> },
      { path: 'accounts/main', element: <AccountMainPage /> },
      { path: 'accounts/history', element: <AccountHistoryPage /> },
      { path: 'accounts/create/intro', element: <AccountCreateIntroPage /> },
      { path: 'accounts/create/pin', element: <AccountCreatePinPage /> },
      { path: 'accounts/create/success', element: <AccountCreateSuccessPage /> },
      { path: 'groups/:groupId/travels/create/destination', element: <TravelCreateDestinationPage /> },
      { path: 'groups/:groupId/travels/create/members', element: <TravelCreateMembersPage /> },
      { path: 'groups/:groupId/travels/create/dates', element: <TravelCreateDatePage /> },
      { path: 'groups/:groupId/travels/create/summary', element: <TravelCreateSummaryPage /> },
      { path: 'groups/:groupId/travels/create/success', element: <TravelCreateSuccessPage /> },
      { path: 'groups/:groupId/travels/history', element: <TravelHistoryPage /> },
      { path: 'groups/:groupId/recap', element: <GroupRecapPage /> },
      { path: 'groups/:groupId/recap/:travelId', element: <TravelRecapDetailPage /> },
    ],
  },
  {
    path: '/offline',
    element: <OfflinePage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
