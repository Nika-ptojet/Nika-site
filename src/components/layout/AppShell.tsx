import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import FixedScreen from '@/components/layout/FixedScreen';
import SideNav from '@/components/layout/SideNav';
import Logo from '@/components/brand/Logo';
import Bunting from '@/components/brand/Bunting';
import { whatsappLink } from '@/lib/whatsapp';

interface Props {
  children: ReactNode;
  /** Image de fond optionnelle (ex. /images/home-bg.jpg). Si absente ou introuvable, seul le dégradé s'affiche. */
  backdrop?: string;
}

// Structure commune : en-tête, navigation (colonne à gauche sur ordinateur, menu sur téléphone), zone centrale fixe.
export default function AppShell({ children, backdrop }: Props) {
  const [menu, setMenu] = useState(false);

  return (
    <FixedScreen>
      {backdrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url('${backdrop}')` }}
        />
      )}
      <Bunting />
      <div className="relative flex h-full flex-col">
        <header className="flex items-center justify-between gap-2 px-4 pb-1 pt-6 md:px-10 md:pt-11">
          <Link to="/" aria-label="Accueil NIKA DECO">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-white md:px-6 md:py-2.5 md:text-base"
            >
              WhatsApp<span className="hidden md:inline"> +229 01 61 32 62 40</span>
            </a>
            <button
              type="button"
              aria-label="Ouvrir le menu"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brand-deep bg-white text-brand-deep md:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <div className="hidden md:block">
            <SideNav />
          </div>
          <section className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 pb-2 md:px-10 md:pb-0">
            {children}
          </section>
        </div>
      </div>

      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-0 z-50 overflow-y-auto bg-white/95 p-5 md:hidden">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-display text-2xl">Menu</span>
            <button
              type="button"
              aria-label="Fermer le menu"
              onClick={() => setMenu(false)}
              className="h-10 w-10 rounded-full border-2 border-brand-deep text-xl text-brand-deep"
            >
              ×
            </button>
          </div>
          <SideNav showHome onNavigate={() => setMenu(false)} />
        </div>
      )}
    </FixedScreen>
  );
}
