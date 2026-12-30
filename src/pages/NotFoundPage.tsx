import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    document.title = '404 — Page Not Found | Aadvik Solutions';
    let robots = document.head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, follow');
  }, []);

  return (
    <div className="min-h-[85vh] flex items-center justify-center pt-28 pb-16 px-4 relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-100/60 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full text-center relative z-10 bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl">
        <div className="text-7xl sm:text-8xl font-black text-[#FF6B00] font-display mb-4 tracking-tighter">
          404
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-3">Page Not Found</h1>
        <p className="text-sm text-slate-600 mb-8 leading-relaxed">
          The requested page coordinates do not exist or have been relocated. Re-route to our core platforms below.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button to="/" variant="glow" size="md" className="w-full sm:w-auto">
            <Home className="w-4 h-4 mr-2" />
            <span>Return to Home</span>
          </Button>
          <Button to="/services" variant="outline" size="md" className="w-full sm:w-auto">
            <span>Explore Services</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
