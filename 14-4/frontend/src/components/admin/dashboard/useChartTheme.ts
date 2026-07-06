import { useThemeStore } from '../../../stores/themeStore'

export function useChartTheme() {
  const theme = useThemeStore((s) => s.theme)
  const isDark = theme === 'dark'

  if (isDark) {
    return {
      text: 'rgba(255,255,255,0.55)',
      grid: 'rgba(255,255,255,0.08)',
      tooltipBg: '#000000',
      tooltipBorder: 'rgba(255,255,255,0.12)',
      tooltipText: '#ffffff',
      pieStroke: '#000000',
      series: ['#ffffff', '#d4d4d4', '#a3a3a3', '#737373'],
      pie: ['#ffffff', '#e5e5e5', '#a3a3a3', '#737373', '#525252', '#404040'],
    }
  }

  return {
    text: 'rgba(0,0,0,0.55)',
    grid: 'rgba(0,0,0,0.08)',
    tooltipBg: '#ffffff',
    tooltipBorder: 'rgba(0,0,0,0.12)',
    tooltipText: '#000000',
    pieStroke: '#ffffff',
    series: ['#000000', '#525252', '#737373', '#a3a3a3'],
    pie: ['#000000', '#262626', '#525252', '#737373', '#a3a3a3', '#d4d4d4'],
  }
}
