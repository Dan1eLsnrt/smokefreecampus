export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Logo dilarang merokok">
      <circle cx="32" cy="32" r="28" fill="#ffffff" stroke="#d64545" strokeWidth="6" />
      <path d="M22 24c-3-3 3-5 0-9M30 24c-3-3 3-5 0-9" fill="none" stroke="#9aa5b5" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="13" y="30" width="30" height="7" rx="1.5" fill="#f3e3c3" />
      <rect x="13" y="30" width="9" height="7" rx="1.5" fill="#e08a3c" />
      <rect x="43" y="30" width="6" height="7" rx="1.5" fill="#d64545" />
      <line x1="14" y1="50" x2="50" y2="14" stroke="#d64545" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}