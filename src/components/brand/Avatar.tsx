export default function Avatar({ className = 'h-24 w-24' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 112" className={className} role="img" aria-label="Nika, votre assistante">
      <circle cx="55" cy="60" r="44" fill="#2BBFBF" />
      <path d="M38 24 55 4 72 24z" fill="#F7D43A" />
      <circle cx="55" cy="5" r="5" fill="#E8423A" />
      <circle cx="40" cy="57" r="6" fill="#0B2E33" />
      <circle cx="70" cy="57" r="6" fill="#0B2E33" />
      <path d="M38 76q17 14 34 0" stroke="#0B2E33" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
