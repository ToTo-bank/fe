import { X, ChevronRight } from 'lucide-react'

import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerOverlay
} from '@/components/ui/drawer'

interface AccountSettingsDrawerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

export function AccountSettingsDrawer({ open, onOpenChange }: AccountSettingsDrawerProps) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerOverlay />
            <DrawerContent className="mx-auto max-w-md rounded-t-[2.5rem] bg-card px-5 pb-10 pt-4">
                <DrawerHeader className="relative flex items-center justify-between p-0 mb-6">
                    <DrawerTitle className="text-xl font-bold text-foreground">계좌 설정</DrawerTitle>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 active:scale-95 transition-transform"
                        aria-label="닫기"
                    >
                        <X className="h-5 w-5 text-muted-foreground" />
                    </button>
                </DrawerHeader>

                {/* <div className="space-y-4">
                    <div className="overflow-hidden rounded-2xl bg-muted/30">
                        <button className="flex w-full items-center justify-between p-5 hover:bg-muted/50 active:bg-muted/80 transition-colors">
                            <span className="font-bold text-foreground">비밀번호 변경</span>
                            <ChevronRight className="h-5 w-5 text-muted-foreground/50" />
                        </button>
                        <div className="h-px bg-card/50" />
                        <button className="flex w-full items-center justify-between p-5 hover:bg-muted/50 active:bg-muted/80 transition-colors">
                            <span className="font-bold text-destructive">계좌 삭제</span>
                        </button>
                    </div>
                </div> */}
            </DrawerContent>
        </Drawer>
    )
}
