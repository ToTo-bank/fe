import { useEffect, useRef, useState } from 'react'
import Globe, { GlobeMethods } from 'react-globe.gl'
import { COUNTRY_CONFIG } from '@/features/travels/constants/countries'
import { TravelHistoryResponse } from '@/features/travels/types'

interface RecapGlobeProps {
  travels: TravelHistoryResponse[]
  onCountryClick: (countryName: string) => void
}

export function RecapGlobe({ travels, onCountryClick }: RecapGlobeProps) {
  const globeEl = useRef<GlobeMethods | undefined>(undefined)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight
        })
      }
    }

    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  useEffect(() => {
    // Auto-rotate
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = true
      globeEl.current.controls().autoRotateSpeed = 1.5
      globeEl.current.controls().enableZoom = false
    }
  }, [globeEl.current])

  // Extract unique visited countries
  const visitedCountries = Array.from(new Set(travels.map(t => t.country)))
    .map(countryName => {
      const config = COUNTRY_CONFIG[countryName]
      if (config && config.lat && config.lng) {
        return {
          name: countryName,
          lat: config.lat,
          lng: config.lng,
          size: 1.5,
          color: '#60A5FA' // Blue marker
        }
      }
      return null
    })
    .filter(Boolean) as { name: string; lat: number; lng: number; size: number; color: string }[]

  return (
    <div ref={containerRef} className="w-full h-[350px] relative flex items-center justify-center overflow-hidden">
      {dimensions.width > 0 && (
        <Globe
          ref={globeEl}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
          bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
          pointsData={visitedCountries}
          pointLat="lat"
          pointLng="lng"
          pointColor="color"
          pointRadius="size"
          pointAltitude={0.05}
          pointsMerge={false}
          onPointClick={(point: any) => onCountryClick(point.name)}
          labelsData={visitedCountries}
          labelLat="lat"
          labelLng="lng"
          labelText="name"
          labelSize={1.5}
          labelDotRadius={0.5}
          labelColor={() => 'rgba(255, 255, 255, 0.9)'}
          labelResolution={2}
          onLabelClick={(label: any) => onCountryClick(label.name)}
        />
      )}
      
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0) 40%, rgba(248, 250, 252, 1) 70%)' }} />
    </div>
  )
}
