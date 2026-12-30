const oauth = 'https://oauth2.googleapis.com/token';
const products = new Set(['aastha_pdf_basic_19', 'aastha_pdf_detailed_54', 'aastha_pdf_complete_94']);
const bytes = new TextEncoder();
function encode(data) {
  return btoa(String.fromCharCode(...data)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
const segment = value => encode(bytes.encode(JSON.stringify(value)));
let cached;
async function publisherToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cached?.account === env.PLAY_SERVICE_ACCOUNT_JSON && cached.until > now + 60) return cached.token;
  const account = JSON.parse(env.PLAY_SERVICE_ACCOUNT_JSON);
  const der = atob(account.private_key.replace(/-----[^-]+-----|\s/g, ''));
  const key = await crypto.subtle.importKey('pkcs8', Uint8Array.from(der, c => c.charCodeAt(0)),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const claims = segment({ iss: account.client_email, iat: now, exp: now + 3300,
    aud: oauth, scope: 'https://www.googleapis.com/auth/androidpublisher' });
  const input = segment({ alg: 'RS256', typ: 'JWT' }) + '.' + claims;
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, bytes.encode(input));
  const response = await fetch(oauth, {
    method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(5000),
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: input + '.' + encode(new Uint8Array(signature)) })
  });
  if (!response.ok) throw Error('Publisher unavailable');
  const result = await response.json();
  if (!result.access_token) throw Error('No Publisher token');
  cached = { account: env.PLAY_SERVICE_ACCOUNT_JSON, token: result.access_token,
    until: now + Math.min(3600, Number(result.expires_in)) };
  return cached.token;
}

export function configured(env) {
  return !!env.PAYMENT_KV && env.PLAY_VERIFICATION_ENABLED === 'true' && !!env.PLAY_SERVICE_ACCOUNT_JSON &&
    env.ALLOWED_PACKAGE === 'com.aasthapujajaap.app';
}

export async function verifyPlay(env, productId, token) {
  if (!products.has(productId) || typeof token !== 'string' || !/^[a-zA-Z0-9._~+-]{16,2048}$/.test(token) || /^\.+$/.test(token)) return 400;
  if (!configured(env)) return 503;
  try {
    const reused = cached?.account === env.PLAY_SERVICE_ACCOUNT_JSON &&
      cached.until > Date.now() / 1000 + 60;
    let auth = await publisherToken(env);
    const url = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' +
      env.ALLOWED_PACKAGE + '/purchases/products/' + productId + '/tokens/' + encodeURIComponent(token);
    const lookup = () => fetch(url, { headers: { Authorization: 'Bearer ' + auth },
      signal: AbortSignal.timeout(6000), redirect: 'manual', cache: 'no-store' });
    let res = await lookup();
    // Refresh a stale cached credential once. Never retry a Play permissions
    // failure or turn it into a rejection of the customer's purchase.
    if (res.status === 401 && reused) {
      const reason = (await res.json().catch(() => null))?.error?.errors?.[0]?.reason;
      if (reason === 'authError' || reason === 'invalidCredentials') {
        if (cached?.token === auth) cached = undefined;
        auth = await publisherToken(env);
        res = await lookup();
      }
    }
    if (res.status === 401 || res.status === 403) return 502;
    if (!res.ok) return [400, 404, 410].includes(res.status) ? 403 : 503;
    const purchase = await res.json();
    if (purchase.purchaseState !== 0 || purchase.consumptionState !== 0 ||
        (purchase.productId !== undefined && purchase.productId !== productId) ||
        (purchase.purchaseToken !== undefined && purchase.purchaseToken !== token)) return 403;
    if (purchase.acknowledgementState !== 0 && purchase.acknowledgementState !== 1) return 503;
    if (purchase.acknowledgementState === 0) {
      // Persist a stable grant before acknowledging. Never store the raw Play token.
      // Restores must still recheck Play for refunds and cancellations.
      const digest = encode(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes.encode(token))));
      await env.PAYMENT_KV.put('play:grant:' + digest, JSON.stringify({ productId, grantedAt: Date.now() }));
      const ack = await fetch(url + ':acknowledge', {
        method: 'POST', headers: { Authorization: 'Bearer ' + auth, 'Content-Type': 'application/json' },
        body: '{}', redirect: 'manual', signal: AbortSignal.timeout(5000)
      });
      if (!ack.ok) return 503;
    }
    return 200;
  } catch { return 503; }
}
