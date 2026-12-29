import { parseJsonBody, requireSuperAdmin, sbFetch, writeAuditLog } from '../_lib/tenantAuth.js';

export default async function handler(req, res) {
  const auth = await requireSuperAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  const action = String(req.query?.action || 'overview').trim();
  const body = req.method === 'GET' ? {} : parseJsonBody(req);

  try {
    // --- SUPER ADMIN OVERVIEW (NO private client message bodies exposed!) ---
    if (action === 'overview') {
      const [tenantsR, connsR, msgCountR, errLogsR, settingsR] = await Promise.all([
        sbFetch('aa_tenants?select=id,status,monthly_price_inr,created_at,is_internal_platform'),
        sbFetch('aa_whatsapp_connections?select=tenant_id,connection_status'),
        sbFetch('aa_messages?select=id', { headers: { Prefer: 'count=exact' } }),
        sbFetch('aa_audit_logs?level=eq.error&select=id', { headers: { Prefer: 'count=exact' } }),
        sbFetch('aa_platform_settings?id=eq.global&select=*&limit=1'),
      ]);

      const tenants = tenantsR.ok ? await tenantsR.json().catch(() => []) : [];
      const conns = connsR.ok ? await connsR.json().catch(() => []) : [];
      const settings = (settingsR.ok ? await settingsR.json().catch(() => []) : [])[0] || null;
      const totalMessages = Number((msgCountR.headers.get('content-range') || '').split('/')[1]) || 0;
      const errorCount = Number((errLogsR.headers.get('content-range') || '').split('/')[1]) || 0;

      const activePaid = tenants.filter((t) => t.status === 'active' && !t.is_internal_platform);
      const mrr = activePaid.reduce((sum, t) => sum + Number(t.monthly_price_inr || settings?.default_monthly_price || 2499), 0);

      return res.status(200).json({
        ok: true,
        kpis: {
          total_clients: tenants.length,
          active_clients: tenants.filter((t) => t.status === 'active').length,
          trial_clients: tenants.filter((t) => t.status === 'trial').length,
          inactive_clients: tenants.filter((t) => ['suspended', 'trial_expired', 'past_due'].includes(t.status)).length,
          connected_whatsapp: conns.filter((c) => c.connection_status === 'connected').length,
          mrr_inr: mrr,
          total_messages_processed: totalMessages,
          error_count: errorCount,
        },
        settings,
      });
    }

    // --- CLIENTS LIST (Metadata only — zero tokens, zero message content) ---
    if (action === 'clients') {
      const [tenantsR, connsR] = await Promise.all([
        sbFetch('aa_tenants?select=*&order=created_at.desc&limit=500'),
        sbFetch('aa_whatsapp_connections?select=tenant_id,connection_status,display_phone,verified_name,quality_rating,last_verified_at'),
      ]);
      const tenants = tenantsR.ok ? await tenantsR.json().catch(() => []) : [];
      const conns = connsR.ok ? await connsR.json().catch(() => []) : [];
      const connMap = new Map(conns.map((c) => [c.tenant_id, c]));

      const enriched = tenants.map((t) => ({
        ...t,
        whatsapp: connMap.get(t.id) || { connection_status: 'not_connected' },
      }));
      return res.status(200).json({ ok: true, clients: enriched });
    }

    // --- ACTIVATE / SUSPEND / RECORD MANUAL PAYMENT ---
    if (action === 'client_status' && req.method === 'POST') {
      const tenantId = String(body.tenant_id || '').trim();
      const status = String(body.status || '').trim();
      const allowed = ['onboarding', 'trial', 'active', 'past_due', 'suspended', 'trial_expired'];
      if (!tenantId || !allowed.includes(status)) {
        return res.status(400).json({ ok: false, error: 'Valid tenant_id and status required.' });
      }
      const patch = {
        status,
        ...(body.monthly_price_inr ? { monthly_price_inr: Number(body.monthly_price_inr) } : {}),
        ...(status === 'trial' ? { trial_started_at: new Date().toISOString(), trial_ends_at: new Date(Date.now() + 7 * 86400000).toISOString() } : {}),
        updated_at: new Date().toISOString(),
      };
      await sbFetch(`aa_tenants?id=eq.${encodeURIComponent(tenantId)}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });

      if (body.mark_paid && body.amount_inr) {
        const amt = Number(body.amount_inr);
        const pResp = await sbFetch('aa_payments', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            tenant_id: tenantId,
            amount_inr: amt,
            gst_inr: 0,
            total_inr: amt,
            provider: 'manual',
            status: 'paid',
            reference_note: String(body.reference_note || 'Approved by Super Admin'),
            paid_at: new Date().toISOString(),
          }),
        });
        const payRow = (pResp.ok ? await pResp.json().catch(() => []) : [])[0];
        if (payRow) {
          await sbFetch('aa_invoices', {
            method: 'POST',
            headers: { Prefer: 'return=minimal' },
            body: JSON.stringify({
              tenant_id: tenantId,
              payment_id: payRow.id,
              invoice_number: `AADV-WA-${Date.now()}`,
              amount_inr: amt,
              gst_inr: 0,
              total_inr: amt,
            }),
          });
        }
      }

      await writeAuditLog({
        actorUserId: auth.user.id,
        tenantId,
        action: 'admin_client_status_changed',
        details: { status, mark_paid: Boolean(body.mark_paid) },
      });
      return res.status(200).json({ ok: true });
    }

    // --- PLATFORM SETTINGS (Editable ₹2,499/mo pricing, trial, grace period, UPI ID) ---
    if (action === 'settings') {
      if (req.method === 'GET') {
        const r = await sbFetch('aa_platform_settings?id=eq.global&select=*&limit=1');
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(200).json({ ok: true, settings: rows[0] || null });
      }
      if (req.method === 'POST' || req.method === 'PATCH') {
        const patch = {
          ...(body.default_monthly_price !== undefined ? { default_monthly_price: Number(body.default_monthly_price) } : {}),
          ...(body.trial_enabled !== undefined ? { trial_enabled: Boolean(body.trial_enabled) } : {}),
          ...(body.trial_duration_days !== undefined ? { trial_duration_days: Number(body.trial_duration_days) } : {}),
          ...(body.grace_period_days !== undefined ? { grace_period_days: Number(body.grace_period_days) } : {}),
          ...(body.manual_upi_id !== undefined ? { manual_upi_id: String(body.manual_upi_id).trim() } : {}),
          ...(body.meta_charges_note !== undefined ? { meta_charges_note: String(body.meta_charges_note).trim() } : {}),
          ...(body.meta_app_id !== undefined ? { meta_app_id: String(body.meta_app_id).trim() } : {}),
          updated_at: new Date().toISOString(),
        };
        const r = await sbFetch('aa_platform_settings?id=eq.global', {
          method: 'PATCH',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify(patch),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        await writeAuditLog({
          actorUserId: auth.user.id,
          action: 'admin_platform_settings_updated',
          details: patch,
        });
        return res.status(200).json({ ok: true, settings: rows[0] || null });
      }
    }

    // --- AUDIT & ERROR LOGS ---
    if (action === 'audit_logs') {
      const r = await sbFetch('aa_audit_logs?order=created_at.desc&limit=100');
      return res.status(200).json({ ok: true, logs: r.ok ? await r.json() : [] });
    }

    // --- SUPPORT TICKETS ---
    if (action === 'support_tickets') {
      if (req.method === 'GET') {
        const r = await sbFetch('aa_support_tickets?order=created_at.desc&limit=100');
        return res.status(200).json({ ok: true, tickets: r.ok ? await r.json() : [] });
      }
      if (req.method === 'PATCH' && body.id) {
        await sbFetch(`aa_support_tickets?id=eq.${encodeURIComponent(body.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: body.status || 'resolved',
            admin_reply: String(body.admin_reply || ''),
            updated_at: new Date().toISOString(),
          }),
        });
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(400).json({ ok: false, error: `Unknown admin action: ${action}` });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Admin API error.' });
  }
}
