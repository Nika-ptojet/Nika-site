import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/demande', label: 'Demander une prestation', dot: 'bg-berry' },
  { to: '/modeles', label: 'Nos modèles', dot: 'bg-sun' },
  { to: '/histoire', label: 'Histoire de NIKA DECO', dot: 'bg-leaf' },
  { to: '/faq', label: 'FAQ', dot: 'bg-sky' },
  { to: '/partenaires', label: 'Partenaires', dot: 'bg-coral' },
  { to: '/contact', label: 'Contact & suggestion', dot: 'bg-brand' },
];

interface Props {
  /** Appelé après un clic (sert à fermer le menu sur téléphone). */
  onNavigate?: () => void;
  /** Ajoute « Accueil » en tête de liste (menu du téléphone). */
  showHome?: boolean;
}

// Colonne de boutons : fixe à gauche sur ordinateur, dans le menu plein écran sur téléphone.
export default function SideNav({ onNavigate, showHome = false }: Props) {
  const items = showHome ? [{ to: '/', label: 'Accueil', dot: 'bg-ink' }, ...ITEMS] : ITEMS;

  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-2.5 md:w-72 md:px-6 md:py-6">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          end={it.to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-3xl border-2 px-4 py-3 text-left text-base font-bold leading-tight md:min-h-12 md:py-2.5 md:text-[15px] ${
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
