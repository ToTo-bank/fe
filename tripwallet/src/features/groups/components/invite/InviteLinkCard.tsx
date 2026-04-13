import { Copy, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface InviteLinkCardProps {
  groupName: string;
  inviteLink: string;
  onCopy: () => void;
  onShare: () => void;
}

export function InviteLinkCard({ groupName, inviteLink, onCopy, onShare }: InviteLinkCardProps) {
  return (
    <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
      <CardContent className="space-y-5 p-5">
        <div className="bg-background text-center rounded-2xl border-border/60 px-3 py-3">
          <p className="text-sm font-medium text-muted-foreground">모임 정보</p>
          <h2 className="mt-1 text-xl font-bold text-foreground">{groupName}</h2>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">초대 링크</p>
          <Input value={inviteLink} readOnly className="h-12 rounded-2xl border-border/70 bg-background text-sm text-foreground/80" aria-label="초대 링크" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" onClick={onCopy} className="h-11 rounded-2xl border-border/70 bg-card font-semibold transition-all hover:bg-muted/60 active:scale-[0.98]">
            <Copy className="h-4 w-4" />
            링크 복사
          </Button>
          <Button
            type="button"
            onClick={onShare}
            className="h-11 rounded-2xl bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" />
            공유하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
