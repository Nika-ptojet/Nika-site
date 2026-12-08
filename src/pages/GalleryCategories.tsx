import { Link } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';
import { GALLERY_CATEGORIES } from '@/features/gallery/categories';

export default function GalleryCategories() {
  return (
    <AppShell>
      <div className="flex w-full max-w-3xl flex-col items-center gap-4">
        <AssistantBubble screen="gallery.categories" />
        <div className="grid w-full grid-cols-2 gap-3">
          {GALLERY_CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/modeles/${c.id}`}
              className={`flex h-24 items-center justify-center rounded-3xl px-3 text-center font-display text-xl text-ink shadow-md transition hover:scale-[1.02] md:h-32 md:text-2xl ${c.bg}`}
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
