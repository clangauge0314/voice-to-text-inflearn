import { useIsMobile, useIsTablet } from '../../../hooks/useMediaQuery'

export function useChartLayout() {
  const isMobile = useIsMobile()
  const isTablet = useIsTablet()

  const height = isMobile ? 240 : isTablet ? 264 : 288

  return {
    height,
    margin: {
      top: 8,
      right: isMobile ? 8 : 16,
      left: isMobile ? 0 : 8,
      bottom: 0,
    },
    tickSize: isMobile ? 10 : 12,
    showYAxis: !isMobile,
  }
}
