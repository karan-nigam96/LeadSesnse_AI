export function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="28" height="28" rx="8" fill="#14B8A6" />
        <circle cx="9" cy="19" r="2.1" fill="white" fillOpacity="0.9" />
        <circle cx="19" cy="19" r="2.1" fill="white" fillOpacity="0.9" />
        <circle cx="14" cy="9.5" r="2.4" fill="white" />
        <path d="M9 19L14 9.5M19 19L14 9.5" stroke="white" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
        <path
          d="M14 5.2L14.9 7.6L17.3 8.5L14.9 9.4L14 11.8L13.1 9.4L10.7 8.5L13.1 7.6L14 5.2Z"
          fill="#FF7A45"
        />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-ink">
        LeadSense <span className="text-primary-600">AI</span>
      </span>
    </div>
  );
}
