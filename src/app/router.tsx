import { Navigate, createBrowserRouter } from 'react-router-dom';
import Home from '@/pages/Home';
import Faq from '@/pages/Faq';
import History from '@/pages/History';
import Partners from '@/pages/Partners';
import Contact from '@/pages/Contact';
import GalleryCategories from '@/pages/GalleryCategories';
import GalleryViewer from '@/pages/GalleryViewer';
import Request from '@/pages/Request';
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/AdminDashboard';
import AgentHome from '@/pages/AgentHome';
import { AdminRoot, RequireAdmin, RequireAgent } from '@/app/AdminRoutes';

export const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/demande', element: <Request /> },
  { path: '/modeles', element: <GalleryCategories /> },
  { path: '/modeles/:category', element: <GalleryViewer /> },
  {
    path: '/admin',
    element: <AdminRoot />,
    children: [
      { path: 'login', element: <AdminLogin /> },
      {
        index: true,
        element: (
          <RequireAdmin>
            <AdminDashboard />
          </RequireAdmin>
        ),
      },
    ],
  },
  {
    path: '/agent',
    element: <AdminRoot />,
    children: [
      { path: 'login', element: <AdminLogin /> },
      {
        index: true,
        element: (
          <RequireAgent>
            <AgentHome />
          </RequireAgent>
        ),
      },
    ],
  },
  { path: '/histoire', element: <History /> },
  { path: '/faq', element: <Faq /> },
  { path: '/partenaires', element: <Partners /> },
  { path: '/contact', element: <Contact /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
