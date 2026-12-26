/**
 * src/utils/startupCoordinator.ts
 * Hybrid Internet-Required Startup State Machine for आस्था : पूजा जाप.
 * - Keeps connectivity state and ad state STRICTLY independent.
 * - Ads can NEVER block application startup (bounded timeout + safe fallback).
 * - Uses the lightweight existing Worker `/api/config` health endpoint (never downloads large scriptures).
 */

export type StartupConnectivityState =
  | 'INITIALIZING'
  | 'CHECKING_CONNECTIVITY'
  | 'READY'
  | 'NO_CONNECTION';

export type StartupAdState =
  | 'AD_IDLE'
  | 'AD_LOADING'
  | 'AD_SHOWN'
  | 'AD_CLOSED'
  | 'AD_UNAVAILABLE';

export interface StartupSnapshot {
  connectivity: StartupConnectivityState;
  ad: StartupAdState;
  backendReachable: boolean;
  lastCheckedAt: number | null;
  errorReason: string | null;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
export const HEALTH_CHECK_URL = `${(
  env.VITE_BACKEND_URL || 'https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev'
).replace(/\/+$/, '')}/api/config`;

export const STARTUP_AD_TIMEOUT_MS = 3500;
export const HEALTH_CHECK_TIMEOUT_MS = 4000;

export const NO_INTERNET_MESSAGE_HI =
  'इंटरनेट कनेक्शन उपलब्ध नहीं है। ऐप की ऑनलाइन सेवाओं का उपयोग करने के लिए कृपया अपना इंटरनेट कनेक्शन चालू करें।';
export const NO_INTERNET_MESSAGE_EN =
  'No internet connection is available. Please turn on your internet connection to use online services.';

export interface HealthCheckDeps {
  isDeviceConnected: () => Promise<boolean>;
  fetchFn?: typeof fetch;
  healthUrl?: string;
  timeoutMs?: number;
}

/**
 * Two-stage connectivity check:
 * A. Device connectivity (Capacitor Network)
 * B. Actual backend/internet reachability via lightweight `/api/config` JSON health check
 */
export async function checkHybridConnectivity(deps: HealthCheckDeps): Promise<{
  connected: boolean;
  backendReachable: boolean;
  reason: string | null;
}> {
  let deviceConnected = false;
  try {
    deviceConnected = await deps.isDeviceConnected();
  } catch {
    deviceConnected = typeof navigator !== 'undefined' ? navigator.onLine : false;
  }

  if (!deviceConnected) {
    return { connected: false, backendReachable: false, reason: 'DEVICE_OFFLINE' };
  }

  const fetchImpl = deps.fetchFn || (typeof fetch !== 'undefined' ? fetch : undefined);
  if (!fetchImpl) {
    return { connected: true, backendReachable: false, reason: 'FETCH_UNAVAILABLE' };
  }

  const url = deps.healthUrl || HEALTH_CHECK_URL;
  const timeoutMs = deps.timeoutMs ?? HEALTH_CHECK_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`${url}${url.includes('?') ? '&' : '?'}ts=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal
    });
    if (!res.ok) {
      return { connected: true, backendReachable: false, reason: `HTTP_${res.status}` };
    }
    const ct = (res.headers?.get?.('content-type') || '').toLowerCase();
    if (ct && !ct.includes('application/json')) {
      return { connected: true, backendReachable: false, reason: 'INVALID_CONTENT_TYPE' };
    }
    const data = (await res.json()) as { ok?: boolean };
    if (data && data.ok === true) {
      return { connected: true, backendReachable: true, reason: null };
    }
    return { connected: true, backendReachable: false, reason: 'INVALID_HEALTH_PAYLOAD' };
  } catch {
    return { connected: true, backendReachable: false, reason: 'BACKEND_UNREACHABLE' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Bounded startup ad runner:
 * Never hangs startup indefinitely and never converts an ad failure into a network failure.
 */
export async function runBoundedStartupAd(
  showAdFn: () => Promise<boolean>,
  timeoutMs: number = STARTUP_AD_TIMEOUT_MS
): Promise<StartupAdState> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const outcome = await Promise.race<'shown' | 'unavailable' | 'timeout'>([
      showAdFn()
        .then((ok) => (ok ? 'shown' : 'unavailable'))
        .catch(() => 'unavailable'),
      new Promise<'timeout'>((resolve) => {
        timer = setTimeout(() => resolve('timeout'), timeoutMs);
      })
    ]);
    return outcome === 'shown' ? 'AD_CLOSED' : 'AD_UNAVAILABLE';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Pure startup coordinator sequence:
 * INITIALIZING -> CHECKING_CONNECTIVITY -> READY | NO_CONNECTION
 * Ad state runs independently and NEVER blocks READY state.
 */
export async function runStartupSequence(opts: {
  healthDeps: HealthCheckDeps;
  showAdFn?: () => Promise<boolean>;
  adTimeoutMs?: number;
}): Promise<StartupSnapshot> {
  const adPromise = opts.showAdFn
    ? runBoundedStartupAd(opts.showAdFn, opts.adTimeoutMs ?? STARTUP_AD_TIMEOUT_MS)
    : Promise.resolve<StartupAdState>('AD_UNAVAILABLE');

  const [health, adState] = await Promise.all([
    checkHybridConnectivity(opts.healthDeps),
    adPromise
  ]);

  return {
    connectivity: health.connected && health.backendReachable ? 'READY' : 'NO_CONNECTION',
    ad: adState,
    backendReachable: health.backendReachable,
    lastCheckedAt: Date.now(),
    errorReason: health.reason
  };
}
