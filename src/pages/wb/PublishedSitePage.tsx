import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { wbApi } from '../../lib/wbApi';
import { WebsiteRenderer } from '../../components/wb/WebsiteRenderer';

export const PublishedSitePage: React.FC<{ forcedSubdomain?: string }> = ({ forcedSubdomain }) => {
  const { subdomain: paramSub } = useParams();
  const sub = forcedSubdomain || paramSub || '';
  const [state, setState] = useState<'loading' | 'published' | 'suspended' | 'expired' | 'unpublished' | 'not_found'>('loading');
  const [data, setData] = useState<any | null>(null);

  useEffect(() => {
    if (!sub) return setState('not_found');
    wbApi.getPublishedSite(sub)
      .then((res) => {
        if (res.status === 'published' && res.snapshot) {
          setData(res);
          setState('published');
          document.title = `${res.snapshot.business_name} | Powered by Aadvik Solutions`;
        } else {
          setState(res.status || 'not_found');
        }
      })
      .catch(() => setState('not_found'));
  }, [sub]);

  if (state === 'loading') {
    return <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] text-sm text-slate-500">Loading website...</div>;
  }

  if (state !== 'published' || !data) {
    const title = state === 'suspended' ? 'Website Suspended' : state === 'expired' ? 'Subscription Expired' : state === 'unpublished' ? 'Website Not Published' : 'Website Not Found';
    const desc = state === 'suspended' ? 'This website is temporarily unavailable.' : state === 'expired' ? 'The owner can renew their plan to bring this site back online.' : `No published site exists for "${sub}.aadvik.solutions".`;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] p-6 text-center">
        <div className="max-w-md bg-white border border-slate-200 rounded-2xl p-8 space-y-3">
          <h1 className="font-display text-2xl font-bold text-slate-950">{title}</h1>
          <p className="text-sm text-slate-600">{desc}</p>
          <Link to="/get-your-website" className="inline-block mt-3 text-xs font-bold text-[#EA580C] hover:underline">
            Create your own website with Aadvik Solutions →
          </Link>
        </div>
      </div>
    );
  }

  const snap = data.snapshot;
  return (
    <WebsiteRenderer
      template={data.template}
      businessName={snap.business_name}
      content={snap.content}
      design={snap.design}
      social={snap.social}
    />
  );
};
