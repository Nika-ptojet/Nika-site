import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import ComingSoon from '@/pages/ComingSoon';
import GalleryCategories from '@/pages/GalleryCategories';
import GalleryViewer from '@/pages/GalleryViewer';
import Request from '@/pages/Request';

// Pages encore vides : elles seront remplacées une à une dans les phases suivantes.
const PLACEHOLDERS = [
  { path: '/histoire', title: 'Histoire de NIKA DECO' },
  { path: '/faq', title: 'FAQ' },
  { path: '/partenaires', title: 'Partenaires' },
  { path: '/contact', title: 'Contact & suggestion' },
];

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/demande', element: <Request /> },
  { path: '/modeles', element: <GalleryCategories /> },
  { path: '/modeles/:category', element: <GalleryViewer /> },
  ...PLACEHOLDERS.map((p) => ({ path: p.path, element: <ComingSoon title={p.title} /> })),
]);
