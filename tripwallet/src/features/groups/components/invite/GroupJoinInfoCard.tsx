import { Card, CardContent } from '@/components/ui/card'

interface GroupJoinInfoCardProps {
  groupName: string
  ownerName: string
}

export function GroupJoinInfoCard({ groupName, ownerName }: GroupJoinInfoCardProps) {
  return (
    <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
      <CardContent className="space-y-4 p-5">
        <div className="rounded-2xl border-border/60 bg-background px-4 py-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">모임 정보</p>
          <h2 className="mt-1 text-xl font-bold text-foreground">{groupName}</h2>
          <p className="mt-2 text-sm text-muted-foreground">모임장 {ownerName}</p>
        </div>

        <div className="rounded-2xl bg-muted/35 px-4 py-4">
          <p className="text-base font-semibold text-foreground">이 모임에 참여하시겠습니까?</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            초대받은 모임에 입장하려면 입장코드를 입력해주세요.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
