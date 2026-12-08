import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/demande', label: 'Demander une prestation', dot: 'bg-berry' },
  { to: '/modeles', label: 'Nos modèles', dot: 'bg-sun' },
  { to: '/histoire', label: 'Histoire de NIKA DECO', dot: 'bg-leaf' },
  { to: '/faq', label: 'FAQ', dot: 'bg-sky' },
  { to: '/partenaires', label: 'Partenaires', dot: 'bg-coral' },
  { to: '/contact', label: 'Contact & suggestion', dot: 'bg-brand' },
];

// Colonne à gauche sur grand écran ; barre défilante horizontale en bas sur téléphone.
export default function SideNav() {
  return (
    <nav
      aria-label="Navigation principale"
      className="order-2 flex shrink-0 gap-2 overflow-x-auto px-3 py-3 md:order-1 md:w-72 md:flex-col md:overflow-visible md:px-6 md:py-6"
    >
      {ITEMS.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          className={({ isActive }) =>
            `flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border-2 px-4 py-2.5 text-left text-sm font-bold leading-tight md:min-h-12 md:whitespace-normal md:rounded-3xl md:text-[15px] ${
              isActive ? 'border-brand-deep bg-brand-deep text-white' : 'border-brand-soft bg-white text-ink hover:border-brand'
            }`
          }
        >
          <span className={`h-3 w-3 shrink-0 rounded-full ${it.dot}`} />
          {it.label}
        </NavLink>
      ))}
    </nav>
  );
}
