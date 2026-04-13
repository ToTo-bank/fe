import { cn } from '@/lib/utils'

import { type Transaction } from '../types'

interface TransactionListProps {
  transactions: Transaction[]
}

export function TransactionList({ transactions }: TransactionListProps) {
  const formatCurrency = (value: string | number) => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value
    return new Intl.NumberFormat('ko-KR').format(numValue)
  }

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const isInflow = (type: string) => type === 'DEPOSIT' || type === 'TRANSFER_IN'

  const getTransactionLabel = (type: string) => {
    switch (type) {
      case 'DEPOSIT':
      case 'TRANSFER_IN':
        return '입금'
      case 'WITHDRAWAL':
        return '출금'
      case 'TRANSFER_OUT':
        return '이체'
      default:
        return '거래'
    }
  }

  return (
    <div className="space-y-6">
      {transactions.map((tx, index) => (
        <div key={`${tx.transactionDate}-${index}`} className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-2xl text-xs font-bold',
                isInflow(tx.transactionType)
                  ? 'bg-secondary text-primary'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {getTransactionLabel(tx.transactionType)}
            </div>
            <div>
              <p className="font-bold text-foreground">{tx.content}</p>
              <p className="text-xs font-medium text-muted-foreground">{formatTime(tx.transactionDate)}</p>
            </div>
          </div>
          <div className="text-right">
            <p
              className={cn(
                'font-bold',
                isInflow(tx.transactionType) ? 'text-primary' : 'text-foreground',
              )}
            >
              {isInflow(tx.transactionType) ? '+' : '-'} {formatCurrency(tx.amount)} {tx.currency || 'KRW'}
            </p>
            {tx.currency && tx.currency !== 'KRW' && (tx as any).krwAmount && (
              <p className="text-[10px] text-muted-foreground">
                ({formatCurrency((tx as any).krwAmount)} KRW)
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
