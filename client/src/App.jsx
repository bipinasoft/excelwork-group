import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { ContentProvider } from './lib/content.jsx';
import SiteLayout from './components/SiteLayout.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';

const Events = lazy(() => import('./pages/Events.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const Work = lazy(() => import('./pages/Work.jsx'));
const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 300);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const Loader = () => <div className="page-loader"><img src="/brand/mark-a-konark-sun.svg" alt="" /></div>;

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
          <Route element={<ContentProvider><SiteLayout /></ContentProvider>}>
            <Route index element={<Home />} />
            <Route path="events" element={<Events />} />
            <Route path="about" element={<About />} />
            <Route path="services" element={<Services />} />
            <Route path="our-work" element={<Work />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
