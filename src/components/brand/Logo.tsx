// Version simplifiée du logo. Pour utiliser le vrai fichier : le placer dans public/logo.png
// et remplacer le contenu de ce composant par <img src="/logo.png" alt="NIKA DECO" />.
export default function Logo() {
  return (
    <div className="flex items-center gap-1.5 md:gap-2">
      <svg viewBox="0 0 54 46" className="h-7 w-8 md:h-[42px] md:w-12" aria-hidden="true">
        <path d="M5 26 27 8l22 18" fill="none" stroke="#2BBFBF" strokeWidth="4" strokeLinecap="round" />
        <circle cx="14" cy="18" r="8" fill="#F7D43A" />
        <circle cx="42" cy="17" r="7" fill="#F58A3A" />
        <path d="M16 5q11-6 22 0" stroke="#3B9ED8" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      <div className="font-display leading-none">
        <div className="text-xl text-ink md:text-2xl">
          nik@ <span style={{ color: '#6B8A1F' }}>déco</span>
        </div>
        <div className="mt-1 hidden font-body text-[10px] font-bold text-ink md:block">accessoire &amp; déco intérieur</div>
      </div>
    </div>
  );
}
