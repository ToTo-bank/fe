import { useState, useEffect } from 'react'

export function useIsScrollAtBottom(threshold = 20) {
  const [isAtBottom, setIsAtBottom] = useState(false)

  useEffect(() => {
    // MobileLayout.tsx에서 스크롤을 감당하는 요소
    const scrollContainer = document.querySelector('main.overflow-y-auto') || document.documentElement
    
    // fallback
    const target = scrollContainer === document.documentElement ? window : scrollContainer

    const handleScroll = () => {
      let scrollHeight, scrollTop, clientHeight
      if (target === window) {
        scrollHeight = document.documentElement.scrollHeight
        scrollTop = window.scrollY
        clientHeight = window.innerHeight
      } else {
        const el = target as HTMLElement
        scrollHeight = el.scrollHeight
        scrollTop = el.scrollTop
        clientHeight = el.clientHeight
      }
      
      const isBottom = Math.ceil(scrollHeight - scrollTop) - clientHeight <= threshold
      setIsAtBottom(isBottom)
    }

    target.addEventListener('scroll', handleScroll, { passive: true })
    // Initial check
    handleScroll()

    return () => target.removeEventListener('scroll', handleScroll)
  }, [threshold])

  return isAtBottom
}
