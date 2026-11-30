// lucide 已移除品牌圖示，這裡自行提供簡化版 SVG（介面同 lucide：接受 className）
export const FacebookIcon = ({ className = 'size-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.55V4.63A20.6 20.6 0 0 0 14.25 4.5c-2.24 0-3.77 1.37-3.77 3.88v2.18H7.95v2.94h2.53V21h3.02Z" />
  </svg>
)

export const InstagramIcon = ({ className = 'size-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
)

export const LineIcon = ({ className = 'size-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 3C6.48 3 2 6.6 2 11.04c0 3.98 3.55 7.31 8.35 7.94.33.07.77.22.88.5.1.25.07.65.03.9l-.14.85c-.04.25-.2.98.86.53 1.06-.44 5.72-3.37 7.8-5.77C21.21 14.4 22 12.8 22 11.04 22 6.6 17.52 3 12 3Zm-3.6 10.4H6.43a.53.53 0 0 1-.53-.53V8.93a.53.53 0 0 1 1.06 0v3.41H8.4a.53.53 0 0 1 0 1.06Zm2.04-.53a.53.53 0 0 1-1.06 0V8.93a.53.53 0 0 1 1.06 0v3.94Zm4.74 0a.53.53 0 0 1-.95.32l-2.02-2.75v2.43a.53.53 0 0 1-1.06 0V8.93a.53.53 0 0 1 .95-.32l2.02 2.75V8.93a.53.53 0 0 1 1.06 0v3.94Zm3.18-2.5a.53.53 0 0 1 0 1.06h-1.44v.92h1.44a.53.53 0 0 1 0 1.06h-1.97a.53.53 0 0 1-.53-.53V8.93c0-.3.24-.53.53-.53h1.97a.53.53 0 0 1 0 1.06h-1.44v.94h1.44Z" />
  </svg>
)
