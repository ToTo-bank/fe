export type GroupCardIssueStep = 'intro' | 'benefit' | 'pin' | 'complete'

export type GroupCardBenefitItem = {
  id: string
  title: string
  icon: 'autoTopup' | 'currency' | 'fee' | 'atm'
}
