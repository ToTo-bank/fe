import { CreditCard } from "lucide-react";
import { useState } from "react";

interface GroupCardVisualPlaceholderProps {
  variant: "intro" | "complete";
}

export function GroupCardVisualPlaceholder({ variant }: GroupCardVisualPlaceholderProps) {
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  if (variant === "complete") {
    return (
      <div className="relative mt-10 flex h-64 w-64 items-center justify-center">
        <div className="absolute inset-0 rounded-[2.75rem] bg-[radial-gradient(circle,_rgba(220,235,255,0.9)_0%,_rgba(220,235,255,0)_70%)] opacity-70" />

        <div className="relative h-[15.5rem] w-[15.5rem]">
          {!imageLoadFailed ? (
            <img
              src="/images/card.png"
              alt="발급 완료된 모임 카드"
              className="h-full w-full select-none object-contain drop-shadow-[0_20px_35px_rgba(59,130,246,0.22)]"
              draggable={false}
              onError={() => setImageLoadFailed(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-[2.75rem] bg-secondary shadow-xl shadow-primary/10">
              <CreditCard className="h-14 w-14 text-primary" />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative mt-14 flex h-52 w-52 items-center justify-center rounded-[2.5rem] bg-secondary shadow-inner">
      <div className="absolute -right-2 -top-4 h-32 w-48 rotate-[7deg] rounded-3xl bg-card p-5 shadow-md">
        <CreditCard className="h-7 w-7 text-primary" />
      </div>
      <div className="absolute bottom-3 left-0 h-32 w-48 -rotate-[12deg] rounded-3xl bg-primary/90 p-5 text-primary-foreground shadow-lg">
        <CreditCard className="h-7 w-7" />
      </div>
    </div>
  );
}
