import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export type ExchangeRateChartPoint = {
  label: string
  rate: number
}

type ExchangeRateAreaChartProps = {
  data: ExchangeRateChartPoint[]
  height?: number
  compact?: boolean
  strokeColor?: string
}

export function ExchangeRateAreaChart({
  data,
  height = 200,
  compact = false,
  strokeColor = '#60A5FA',
}: ExchangeRateAreaChartProps) {
  const safeData = data.length ? data : [{ label: '-', rate: 0 }]
  const maxRate = Math.max(...safeData.map((point) => point.rate))
  const minRate = Math.min(...safeData.map((point) => point.rate))
  const gradientId = `rate-gradient-${compact ? 'compact' : 'detail'}-${strokeColor.replace('#', '')}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={safeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={strokeColor} stopOpacity={0.3} />
            <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          hide={compact}
        />
        <YAxis
          domain={[minRate - 5, maxRate + 5]}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          hide={compact}
        />
        {!compact ? (
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              fontSize: 12,
            }}
            formatter={(value: number) => [`${value.toFixed(2)} KRW`, '환율']}
          />
        ) : null}
        <Area
          type="monotone"
          dataKey="rate"
          stroke={strokeColor}
          strokeWidth={2.5}
          fill={`url(#${gradientId})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
