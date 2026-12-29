/**
 * Shared server-side helpers for multi-tenant WhatsApp Automation SaaS.
 * - Verifies Supabase JWT directly against Supabase Auth API
 * - Resolves tenant_id strictly from auth.uid() (NEVER trusts frontend tenant_id)
 * - Performs all privileged DB reads/writes via SUPABASE_SERVICE_ROLE_KEY
 */

export function getSupabaseConfig() {
  const url = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return { url, anonKey, serviceKey };
}

export async function sbFetch(path, options = {}) {
  const { url, serviceKey } = getSupabaseConfig();
  if (!url || !serviceKey) {
    throw new Error('Supabase server credentials are not configured.');
  }
  const resp = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  return resp;
}

export async function verifyUser(req) {
  const authHeader = req.headers?.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing Authorization Bearer token.' };
  }
  const token = authHeader.slice(7).trim();
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    return { ok: false, status: 503, error: 'Supabase not configured.' };
  }

  const resp = await fetch(`${url}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  });
  if (!resp.ok) {
    return { ok: false, status: 401, error: 'Invalid or expired session.' };
  }
  const user = await resp.json().catch(() => null);
  if (!user?.id) {
    return { ok: false, status: 401, error: 'Invalid user session.' };
  }
  return { ok: true, user, token };
}

export async function requireSuperAdmin(req) {
  const auth = await verifyUser(req);
  if (!auth.ok) return auth;
  const resp = await sbFetch(
    `admin_profiles?id=eq.${encodeURIComponent(auth.user.id)}&select=id,role,email`
  );
  const rows = await resp.json().catch(() => []);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, status: 403, error: 'Super Admin access required.' };
  }
  return { ok: true, user: auth.user, admin: rows[0] };
}

export async function requireTenant(req, { autoCreate = false } = {}) {
  const auth = await verifyUser(req);
  if (!auth.ok) return auth;

  const resp = await sbFetch(
    `aa_tenants?owner_user_id=eq.${encodeURIComponent(auth.user.id)}&select=*&limit=1`
  );
  if (!resp.ok) {
    return { ok: false, status: 502, error: 'Failed to load workspace.' };
  }
  let rows = await resp.json().catch(() => []);

  if ((!Array.isArray(rows) || rows.length === 0) && autoCreate) {
    const createResp = await sbFetch('aa_tenants', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify({
        owner_user_id: auth.user.id,
        business_name: auth.user.user_metadata?.business_name || 'My Business',
        owner_name: auth.user.user_metadata?.full_name || '',
        email: auth.user.email || '',
        phone: auth.user.user_metadata?.phone || '',
        status: 'onboarding',
      }),
    });
    if (createResp.ok) {
      rows = await createResp.json().catch(() => []);
    }
  }

  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, status: 404, error: 'No workspace found for this account.', user: auth.user };
  }

  return { ok: true, user: auth.user, tenant: rows[0] };
}

export function parseJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(String(req.body));
  } catch {
    return {};
  }
}

export async function writeAuditLog({ actorUserId = null, tenantId = null, action, level = 'info', details = {} }) {
  try {
    await sbFetch('aa_audit_logs', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        actor_user_id: actorUserId,
        tenant_id: tenantId,
        action,
        level,
        details,
      }),
    });
  } catch {
    // Audit logging must never break primary flows
  }
}
