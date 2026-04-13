export interface CountryConfig {
  code: string
  photo: string
  currencySymbol: string
  lat?: number
  lng?: number
}

export const COUNTRY_CONFIG: Record<string, CountryConfig> = {
  '네덜란드': {
    code: 'NL',
    photo: 'https://images.unsplash.com/photo-1558000143-a78f8299c40b?q=80&w=1740&auto=format&fit=crop',
    currencySymbol: '€',
    lat: 52.1326,
    lng: 5.2913
  },
  '대한민국': {
    code: 'KR',
    photo: 'https://images.unsplash.com/photo-1535189043414-47a3c49a0bed?q=80&w=2062&auto=format&fit=crop',
    currencySymbol: '₩',
    lat: 35.9078,
    lng: 127.7669
  },
  '독일': {
    code: 'DE',
    photo: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=800',
    currencySymbol: '€',
    lat: 51.1657,
    lng: 10.4515
  },
  '미국': {
    code: 'US',
    photo: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=800',
    currencySymbol: '$',
    lat: 37.0902,
    lng: -95.7129
  },
  '벨기에': {
    code: 'BE',
    photo: 'https://images.unsplash.com/photo-1547057951-61fcf322bb1e?q=80&w=1548&auto=format&fit=crop',
    currencySymbol: '€',
    lat: 50.5039,
    lng: 4.4699
  },
  '스위스': {
    code: 'CH',
    photo: 'https://images.unsplash.com/photo-1570161766218-f8488ebb8078?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    currencySymbol: 'Fr',
    lat: 46.8182,
    lng: 8.2275
  },
  '스페인': {
    code: 'ES',
    photo: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?q=80&w=1740&auto=format&fit=crop',
    currencySymbol: '€',
    lat: 40.4637,
    lng: -3.7492
  },
  '영국': {
    code: 'GB',
    photo: 'https://images.unsplash.com/photo-1486299267070-83823f5448dd?q=80&w=1742&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    currencySymbol: '£',
    lat: 55.3781,
    lng: -3.4360
  },
  '오스트리아': {
    code: 'AT',
    photo: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?q=80&w=800',
    currencySymbol: '€',
    lat: 47.5162,
    lng: 14.5501
  },
  '이탈리아': {
    code: 'IT',
    photo: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?q=80&w=800',
    currencySymbol: '€',
    lat: 41.8719,
    lng: 12.5674
  },
  '일본': {
    code: 'JP',
    photo: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800',
    currencySymbol: '¥',
    lat: 36.2048,
    lng: 138.2529
  },
  '중국': {
    code: 'CN',
    photo: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?q=80&w=800',
    currencySymbol: '¥',
    lat: 35.8617,
    lng: 104.1954
  },
  '포르투갈': {
    code: 'PT',
    photo: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?q=80&w=800',
    currencySymbol: '€',
    lat: 39.3999,
    lng: -8.2245
  },
  '프랑스': {
    code: 'FR',
    photo: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=800',
    currencySymbol: '€',
    lat: 46.2276,
    lng: 2.2137
  },
}
