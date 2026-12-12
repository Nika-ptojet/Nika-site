import { useState } from 'react';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/features/admin/auth/AuthProvider';
import RequestsPanel from '@/features/admin/requests/RequestsPanel';
import NotesPanel from '@/features/admin/notes/NotesPanel';
import AppointmentsPanel from '@/features/admin/appointments/AppointmentsPanel';
import GalleryPanel from '@/features/admin/gallery/GalleryPanel';
import JournalPanel from '@/features/admin/journal/JournalPanel';
import CashPanel from '@/features/admin/cash/CashPanel';
import SuggestionsPanel from '@/features/admin/suggestions/SuggestionsPanel';
import { btnGhost } from '@/features/admin/ui';

type Tab = 'requests' | 'cash' | 'notes' | 'journal' | 'appointments' | 'gallery' | 'suggestions';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [tab, setTab] = useState<Tab>('requests');
  const [newCount, setNewCount] = useState(0);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'requests', label: `Demandes${newCount ? ` (${newCount} nouvelle${newCount > 1 ? 's' : ''})` : ''}` },
    { id: 'notes', label: 'Points du jour' },
    { id: 'journal', label: 'Journal' },
    { id: 'appointments', label: 'Rappels & prestations' },
    { id: 'cash', label: 'Caisse' },
    { id: 'gallery', label: 'Galerie' },
    { id: 'suggestions', label: 'Suggestions' },
  ];

  return (
    <div className="h-[100dvh] overflow-y-auto bg-brand-mist">
      <header className="sticky top-0 z-10 border-b-2 border-brand-soft bg-white px-4 py-3">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden md:inline">{user?.email}</span>
            <button type="button" className={btnGhost} onClick={() => void logout()}>Déconnexion</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-4 p-4">
        <nav className="flex flex-wrap gap-2" aria-label="Sections de l’espace admin">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-5 py-2.5 font-bold ${tab === t.id ? 'bg-brand-deep text-white' : 'border-2 border-brand-soft bg-white'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        {tab === 'requests' && <RequestsPanel onNewCount={setNewCount} />}
        {tab === 'notes' && <NotesPanel />}
        {tab === 'journal' && <JournalPanel />}
        {tab === 'appointments' && <AppointmentsPanel />}
        {tab === 'cash' && <CashPanel />}
        {tab === 'gallery' && <GalleryPanel />}
        {tab === 'suggestions' && <SuggestionsPanel />}
      </main>
    </div>
  );
}
