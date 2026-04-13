import { Calendar, DollarSign, Clock, Users, ArrowRight, Heart, Star, PieChart, Receipt, MapPin, Sparkles, Share } from 'lucide-react'

// Slide 0: The Journey Overview
export function SlideOverview({ countryPhoto, countryCode, travelCountry, travelName, groupName, duration, startDate, endDate }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col">
        <div className="h-[280px] w-full p-4 pb-0 relative">
          <div
            className="w-full h-full rounded-[28px] bg-cover bg-center shadow-inner"
            style={{ backgroundImage: `url(${countryPhoto})` }}
          />
          <div className="absolute top-8 left-8 bg-white/20 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-1.5 text-white shadow-sm border border-white/30">
            <span className={`fi fis fi-${countryCode.toLowerCase()} rounded-sm text-[10px]`} />
            <span className="text-[12px] font-bold tracking-wide">{travelCountry}</span>
          </div>
        </div>

        <div className="p-8 pt-8 flex flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-blue-50 text-blue-500 text-[11px] font-bold tracking-widest">
            우리의 시작점
          </div>
          <h1 className="text-[24px] font-black text-slate-900 leading-tight mb-4">
            {travelName}
          </h1>
          <p className="text-slate-500 font-medium text-[15px] leading-relaxed mb-6">
            <strong>{groupName}</strong> 친구들과 함께한<br />
            치열하고 즐거웠던 <strong>{duration}일</strong>간의 여정
          </p>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
            <Calendar className="w-4 h-4" />
            {startDate?.replace(/-/g, '.')} - {endDate?.replace(/-/g, '.')}
          </div>
        </div>
      </div>
    </div>
  )
}

// Slide 1: Companions & Stats
export function SlideCompanions({ membersCount, travelCountry, txCount }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mb-6">
          <Users className="w-8 h-8 text-purple-500" />
        </div>

        <h2 className="text-[22px] font-black text-slate-900 mb-4">함께라서 즐거웠던 시간</h2>
        <p className="text-slate-500 font-medium text-[15px] leading-relaxed mb-10">
          총 <strong>{membersCount}명</strong>의 소중한 사람들과<br />
          {travelCountry}의 곳곳을 누비며<br />
          잊지 못할 추억을 만들었어요.
        </p>

        <div className="w-full grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center">
            <MapPin className="w-5 h-5 text-slate-400 mb-2" />
            <span className="text-slate-900 font-bold text-lg">{travelCountry}</span>
            <span className="text-slate-400 text-[11px] mt-1 font-semibold">도착지</span>
          </div>
          <div className="bg-slate-50 rounded-2xl p-4 flex flex-col items-center">
            <Receipt className="w-5 h-5 text-slate-400 mb-2" />
            <span className="text-slate-900 font-bold text-lg">{txCount}번</span>
            <span className="text-slate-400 text-[11px] mt-1 font-semibold">함께한 결제</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Slide 2: Our Total
export function SlideOurTotal({ txCount, totalTripExpense, currency }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
          <DollarSign className="w-8 h-8 text-emerald-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">우리의 총합</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6 leading-tight">
          함께 만든<br /><span className="text-emerald-500">{txCount}개</span>의 추억
        </h3>
        <div className="bg-emerald-50 w-full py-5 rounded-[24px] mb-6 shadow-inner border border-emerald-100">
          <span className="text-[32px] font-black text-slate-800">{(totalTripExpense || 0).toLocaleString()}</span>
          <span className="text-[16px] font-bold text-emerald-600/80 ml-1">{currency || 'KRW'}</span>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2">
          우리가 함께 웃고 떠들며 기록한 소중한 비용입니다. 돈으로 환산할 수 없는 가치가 담겨있어요.
        </p>
      </div>
    </div>
  )
}

// Slide 3: Time Together
export function SlideTimeTogether({ ampm, displayHour }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-violet-50 flex items-center justify-center mb-6">
          <Clock className="w-8 h-8 text-violet-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">함께한 시간</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6">우리들의 골든타임</h3>
        <div className="bg-violet-50 w-full py-5 rounded-[24px] mb-6 shadow-inner border border-violet-100">
          <span className="text-[32px] font-black text-violet-600">{ampm} {displayHour}시 <span className="text-[22px] text-slate-600">무렵</span></span>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2">
          이 시간대에 우리의 카드가 가장 바쁘게 움직였네요! 가장 활기차게 여행을 즐기던 순간입니다.
        </p>
      </div>
    </div>
  )
}

// Slide 4: Solidarity
export function SlideSolidarity({ unityScore }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center mb-6">
          <Users className="w-8 h-8 text-rose-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">결속력</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6 leading-tight">끈끈한<br />결속력 지수</h3>
        <div className="bg-rose-50 w-full py-5 rounded-[24px] mb-6 shadow-inner border border-rose-100">
          <span className="text-[36px] font-black text-rose-600">{unityScore}%</span>
          <span className="text-[18px] font-bold text-slate-600 ml-1">의 일치율</span>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2">
          {unityScore >= 80
            ? "모든 순간을 '따로'가 아닌 '같이' 보냈군요. 늘 같이 움직였다는 기록입니다."
            : unityScore >= 50
              ? "절반 이상은 함께 결제했지만, 각자 결제한 경우도 꽤 있었네요."
              : "대부분은 따로 결제했어요. 함께 결제한 순간은 상대적으로 적었습니다."}
        </p>
      </div>
    </div>
  )
}

// Slide 5: Start & End
export function SlideStartEnd({ firstFranchise, lastFranchise }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-6">
          <ArrowRight className="w-8 h-8 text-blue-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">시작과 끝</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-8 leading-tight">여행의 첫 페이지와<br />마지막 장</h3>
        <div className="w-full flex flex-col gap-3 mb-8">
          <div className="flex items-center justify-between bg-blue-50 py-3.5 px-5 rounded-2xl shadow-inner border border-blue-100">
            <span className="text-[12px] font-black text-blue-500 uppercase tracking-widest bg-white px-2 py-1 rounded-md shadow-sm">START</span>
            <span className="text-[16px] font-bold text-slate-800 text-right truncate w-40">{firstFranchise}</span>
          </div>
          <div className="flex items-center justify-between bg-slate-100 py-3.5 px-5 rounded-2xl shadow-inner border border-slate-200">
            <span className="text-[12px] font-black text-slate-500 uppercase tracking-widest bg-white px-2 py-1 rounded-md shadow-sm">END</span>
            <span className="text-[16px] font-bold text-slate-800 text-right truncate w-40">{lastFranchise}</span>
          </div>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2">
          설레는 마음으로 문을 열었던 곳과 아쉬움을 뒤로하고 마지막으로 머문 곳입니다.
        </p>
      </div>
    </div>
  )
}

// Slide 6: Smallest Amount
export function SlideSmallestAmount({ amount, franchiseName, currency }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center mb-6">
          <Heart className="w-8 h-8 text-amber-500 fill-amber-500/20" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">가장 소중한 소액</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6">소소하지만 확실한 행복</h3>
        <div className="bg-amber-50 py-5 px-6 rounded-[24px] mb-6 shadow-inner border border-amber-100 w-full">
          <div className="text-[28px] font-black text-amber-600 mb-1">{(amount || 0).toLocaleString()}{currency || '원'}</div>
          <div className="text-[15px] font-bold text-slate-600">의 소확행</div>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2">
          <strong className="text-slate-800">{franchiseName}</strong>에서의 소박한 지출. 가장 적은 금액이었지만, 그 즐거움만큼은 결코 작지 않았을 거예요.
        </p>
      </div>
    </div>
  )
}

// Slide 7: Largest Amount
export function SlideLargestAmount({ amount, franchiseName, currency }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center overflow-hidden relative">
        <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center mb-6 relative z-10 animate-pulse">
          <Star className="w-8 h-8 text-orange-500 fill-orange-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase relative z-10">가장 거액</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6 relative z-10">이번 여행 최고의 Flex!</h3>
        <div className="w-full bg-gradient-to-br from-orange-400 to-rose-500 py-6 px-4 rounded-[24px] mb-6 shadow-xl transform -skew-x-2 relative z-10">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-20 h-20 bg-black/10 rounded-full blur-xl -translate-x-1/2 translate-y-1/2" />
          <div className="text-[32px] font-black text-white transform skew-x-2 drop-shadow-md relative z-10">
            {(amount || 0).toLocaleString()}{currency || '원'}
          </div>
          <div className="text-white/90 text-[14px] font-bold skew-x-2 mt-1 relative z-10 tracking-wide uppercase">
            화끈한 결제
          </div>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed px-2 relative z-10">
          <strong className="text-slate-800">{franchiseName}</strong>에서 우리는 가장 대담해졌네요. 우리를 가장 행복하게 만들었던 순간이었나요?
        </p>
      </div>
    </div>
  )
}


// Slide 8: 1/N Aesthetics
export function SlideAesthetics({ leaderUserName }: any) {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center mb-6">
          <PieChart className="w-8 h-8 text-indigo-500" />
        </div>
        <h2 className="text-[14px] font-bold text-slate-400 mb-2 tracking-widest uppercase">N분의 1의 미학</h2>
        <h3 className="text-[26px] font-black text-slate-900 mb-6 leading-tight">평화로운<br />정산의 세계</h3>
        <div className="bg-indigo-50 w-full py-5 rounded-[24px] mb-6 shadow-inner border border-indigo-100">
          <span className="text-[22px] font-black text-indigo-600">1/N의 아름다운 조화</span>
        </div>
        <p className="text-slate-500 font-medium text-[14px] leading-relaxed mb-6 px-2">
          누군가 더 냈어도 결국 우린 함께였습니다. <strong className="text-slate-800">{leaderUserName}</strong> 님의 진두지휘 아래 공평하고 평화로운 마무리를 앞두고 있어요.
        </p>
      </div>
    </div>
  )
}

// Slide 9: Resolution & Share
export function SlideResolution() {
  return (
    <div className="w-full shrink-0 snap-center flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-[360px] flex flex-col">
        <div className="bg-white rounded-[40px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] p-10 flex flex-col items-center text-center mb-6">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-6">
            <Sparkles className="w-10 h-10 text-blue-500" />
          </div>
          <h2 className="text-[24px] font-black text-slate-900 mb-4 leading-tight">
            우리의 빛나는<br />기억 보관소
          </h2>
          <p className="text-slate-500 font-medium text-[15px] leading-relaxed">
            앞으로도 이 여행의 기록들을<br />
            트립월렛에 영원히 간직할게요.
          </p>
        </div>

        <button className="w-full h-[60px] bg-slate-900 text-white font-bold text-[16px] rounded-[24px] flex items-center justify-center gap-2 shadow-xl shadow-slate-900/20 active:scale-[0.98] transition-all">
          <Share className="w-5 h-5" />
          추억 공유하기
        </button>
      </div>
    </div>
  )
}
