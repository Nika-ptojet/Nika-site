const COLORS = ['#E8423A', '#F7D43A', '#4CAF50'];

// Guirlande de fanions décorative en haut de l'écran.
export default function Bunting() {
  return (
    <svg
      viewBox="0 0 1280 70"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-0 top-0 h-8 w-full opacity-35 md:h-12"
      aria-hidden="true"
    >
      <path d="M0 10Q640 70 1280 10" stroke="#0B2E33" fill="none" />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 40 + i * 100;
        const y = 20 + 24 * Math.sin((i / 11) * Math.PI);
        return <polygon key={i} points={`${x},${y} ${x + 40},${y + 3} ${x + 18},${y + 34}`} fill={COLORS[i % 3]} />;
      })}
    </svg>
  );
}
