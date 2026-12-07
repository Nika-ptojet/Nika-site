import { createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';

// Les autres routes (request, gallery, faq, admin...) seront ajoutées phase par phase.
export const router = createBrowserRouter([{ path: '/', element: <Home /> }]);
