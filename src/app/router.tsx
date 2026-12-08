import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import ComingSoon from '@/pages/ComingSoon';

// Pages encore vides : elles seront remplacées une à une dans les phases suivantes.
const PLACEHOLDERS = [
  { path: '/demande', title: 'Demander une prestation' },
  { path: '/modeles', title: 'Nos modèles' },
  { path: '/histoire', title: 'Histoire de NIKA DECO' },
  { path: '/faq', title: 'FAQ' },
  { path: '/partenaires', title: 'Partenaires' },
  { path: '/contact', title: 'Contact & suggestion' },
];

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  ...PLACEHOLDERS.map((p) => ({ path: p.path, element: <ComingSoon title={p.title} /> })),
]);
