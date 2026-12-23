/* Remote persistence service (Mangal Setu Biodata Maker)
 * SECURITY:
 * - Share links always point to ad-free, noindex view.html?id=<uuid> (NEVER index.html).
 * - Unpublish/DELETE requires a secret ownerToken validated server-side via EDGE_FUNCTION_URL.
 *   Direct anonymous DELETE against public Storage buckets is intentionally blocked.
 */
window.Bio = window.Bio || {};

function generateOwnerToken() {
  const bytes = new Uint8Array(32);
  if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }
  return crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
}

function buildShareUrl(id) {
  const basePath = location.pathname.replace(/[^/]*$/, '');
  return `${location.origin}${basePath}view.html?id=${encodeURIComponent(id)}`;
}

window.Bio.api = {
  isConfigured() {
    const { SB_URL, SB_KEY, EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    return Boolean(EDGE_FUNCTION_URL || (SB_URL && SB_KEY));
  },

  async publish({ lang, data, photos }) {
    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    if (!EDGE_FUNCTION_URL) {
      throw new Error('SECURE_BACKEND_REQUIRED');
    }

    const ownerToken = generateOwnerToken();
    const res = await fetch(`${EDGE_FUNCTION_URL.replace(/\/$/, '')}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ L: lang, data, photos, ownerToken }),
    });

    if (!res.ok) throw new Error('PUBLISH_FAILED');
    const json = await res.json();
    const id = String(json.id || '');
    if (!/^[\w-]{36}$/.test(id)) throw new Error('INVALID_ID');

    return {
      id,
      ownerToken,
      url: buildShareUrl(id),
    };
  },

  async unpublish(id, ownerToken) {
    const { EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    if (!EDGE_FUNCTION_URL) {
      throw new Error('SECURE_BACKEND_REQUIRED');
    }
    if (!/^[\w-]{36}$/.test(String(id || ''))) {
      throw new Error('INVALID_ID');
    }
    if (!ownerToken || String(ownerToken).length < 16) {
      throw new Error('MISSING_OWNER_TOKEN');
    }

    const res = await fetch(`${EDGE_FUNCTION_URL.replace(/\/$/, '')}/unpublish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ id, ownerToken }),
    });

    if (!res.ok && res.status !== 404) {
      throw new Error('UNPUBLISH_FAILED');
    }
    return true;
  },

  async fetchById(id) {
    if (!/^[\w-]{36}$/.test(String(id || ''))) {
      throw new Error('INVALID_ID');
    }

    const { SB_URL, STORAGE_BUCKET, EDGE_FUNCTION_URL } = window.Bio.CONFIG;
    let res;
    if (EDGE_FUNCTION_URL) {
      res = await fetch(`${EDGE_FUNCTION_URL.replace(/\/$/, '')}/get?id=${encodeURIComponent(id)}`);
    } else if (SB_URL) {
      res = await fetch(`${SB_URL.replace(/\/$/, '')}/storage/v1/object/public/${STORAGE_BUCKET}/${id}.json`);
    } else {
      throw new Error('NOT_CONFIGURED');
    }
    if (!res.ok) throw new Error('NOT_FOUND');

    const json = await res.json();
    const safeLang = [0, 1, 2].includes(json.L) ? json.L : 0;
    const safePhotos = Object.fromEntries(
      Object.entries(json.photos || {}).filter(([, src]) =>
        String(src).startsWith('data:image/jpeg;base64,')
      )
    );

    return {
      lang: safeLang,
      data: json.data || {},
      photos: safePhotos,
    };
  },
};
