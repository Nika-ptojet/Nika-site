import type { ReactNode } from 'react';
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

// Structure commune à toutes les pages du site : en-tête, navigation, zone centrale fixe.
export default function AppShell({ children, backdrop }: Props) {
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
        <header className="flex items-center justify-between px-4 pb-1 pt-9 md:px-10 md:pt-11">
          <Link to="/" aria-label="Accueil NIKA DECO">
            <Logo />
          </Link>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white md:px-6 md:text-base"
          >
            WhatsApp<span className="hidden md:inline"> +229 01 61 32 62 40</span>
          </a>
        </header>
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <SideNav />
          <section className="order-1 flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 md:order-2 md:px-10">
            {children}
          </section>
        </div>
      </div>
    </FixedScreen>
  );
}
