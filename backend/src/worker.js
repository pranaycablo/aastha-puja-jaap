/**
 * Aastha Puja Jaap - Edge Security & Secret Isolation Worker
 * Keeps HMAC signing secrets, integrity verification, and scripture/translation proxies
 * off the client APK so reverse-engineering cannot extract server secrets or forge tokens.
 */

const ALLOWED_SHA256 = [
  "ca956435690a9d1542626aba8ff86e4b9a1537ea0bdc31b7d36fe90d57b47e2f",
];

// Zero Owner Cost runtime state (conservative isolate-level cache & daily AI cap)
const TRANSLATE_CACHE_MAX = 300;
const __aasthaTranslateCache = new Map();
let __aasthaDailyAiDay = "";
let __aasthaDailyAiCount = 0;

function parseSafeDailyAiLimit(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return 0;
  const parsed = Number.parseInt(String(raw).trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(500, parsed);
}

function checkAndIncrementDailyAiQuota(env) {
  // Fail-closed: if cost guard is off, paid mode requested, or Workers AI disabled, block inference.
  const freeOnly = String(env?.FREE_ONLY_MODE ?? "true").toLowerCase() === "true";
  const allowPaidInference = String(env?.ALLOW_PAID_INFERENCE ?? "false").toLowerCase() === "true";
  const aiEnabled = String(env?.ENABLE_WORKERS_AI_INFERENCE ?? "false").toLowerCase() === "true";
  if (!freeOnly || allowPaidInference || !aiEnabled) {
    return { allowed: false, reason: "WORKERS_AI_DISABLED_FOR_ZERO_COST" };
  }
  const maxDaily = parseSafeDailyAiLimit(env?.AI_DAILY_MAX_REQUESTS);
  if (maxDaily <= 0) {
    return { allowed: false, reason: "AI_DAILY_MAX_REQUESTS_ZERO" };
  }
  const todayUtc = new Date().toISOString().slice(0, 10);
  if (__aasthaDailyAiDay !== todayUtc) {
    __aasthaDailyAiDay = todayUtc;
    __aasthaDailyAiCount = 0;
  }
  if (__aasthaDailyAiCount >= maxDaily) {
    return { allowed: false, reason: "FREE_DAILY_QUOTA_REACHED" };
  }
  __aasthaDailyAiCount += 1;
  return { allowed: true, used: __aasthaDailyAiCount, limit: maxDaily };
}

function getCachedTranslation(key) {
  const hit = __aasthaTranslateCache.get(key);
  if (!hit) return null;
  // Refresh insertion order for simple LRU behavior
  __aasthaTranslateCache.delete(key);
  __aasthaTranslateCache.set(key, hit);
  return hit;
}

function setCachedTranslation(key, value) {
  if (__aasthaTranslateCache.size >= TRANSLATE_CACHE_MAX) {
    const oldestKey = __aasthaTranslateCache.keys().next().value;
    if (oldestKey !== undefined) __aasthaTranslateCache.delete(oldestKey);
  }
  __aasthaTranslateCache.set(key, value);
}

const DEFAULT_ALLOWED_ORIGINS = new Set([
  "https://localhost",
  "http://localhost",
  "http://localhost:5173",
  "capacitor://localhost",
]);

function getCorsHeaders(request, env) {
  const origin = (request?.headers?.get("Origin") || "").trim();
  const configured = (env?.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const allowed = configured.length > 0 ? new Set(configured) : DEFAULT_ALLOWED_ORIGINS;
  const allowOrigin = origin && allowed.has(origin) ? origin : "";
  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-App-Package, X-App-Signature, X-App-Token",
    "Cache-Control": "no-store",
    "Vary": "Origin",
  };
  if (allowOrigin) headers["Access-Control-Allow-Origin"] = allowOrigin;
  return headers;
}

const CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-App-Package, X-App-Signature, X-App-Token",
  "Cache-Control": "no-store",
};

function jsonResponse(data, status = 200, request = null, env = null) {
  const cors = request ? getCorsHeaders(request, env) : CORS_HEADERS;
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...cors,
    },
  });
}

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const RAZORPAY_PRODUCT_PRICES_INR = {
  kundali_19: 19,
  kundali_97: 97,
  kundali_197: 197,
  anka_19: 19,
  anka_91: 91,
  anka_97: 97,
  anka_197: 197,
  anka_1970: 1970,
  hastrekha_19: 19,
  hastrekha_197: 197,
  ebook_dakshina_1: 1,
  ebook_dakshina_3: 3,
  ebook_dakshina_5: 5,
  ebook_dakshina_7: 7,
  ebook_dakshina_11: 11,
};

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function signHmacToken(secret, payloadObj) {
  const payload = utf8ToBase64(JSON.stringify(payloadObj));
  const sigHex = await hmacSha256Hex(secret, payload);
  return `${payload}.${sigHex}`;
}

export default {
  async fetch(request, env) {
    try {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: getCorsHeaders(request, env) });
      }

      const url = new URL(request.url);
      const path = url.pathname;

    // 1. Public remote runtime config (never exposes secrets)
    if (request.method === "GET" && path === "/api/config") {
      return jsonResponse({
        ok: true,
        appVersion: env.APP_VERSION || "2.6.3",
        allowedPackage: env.ALLOWED_PACKAGE || "com.aasthapujajaap.app",
        integrityRequired: true,
        costGuard: {
          freeOnlyMode: String(env.FREE_ONLY_MODE ?? "true").toLowerCase() === "true",
          allowPaidApi: false,
          allowPaidInference: false,
          allowAutomaticUpgrade: false,
          workersAiInferenceEnabled: String(env.ENABLE_WORKERS_AI_INFERENCE ?? "false").toLowerCase() === "true",
          globalQuotaEnforced: false,
          aiDailyLimit: parseSafeDailyAiLimit(env.AI_DAILY_MAX_REQUESTS),
        },
        timestamp: Date.now(),
      }, 200, request, env);
    }

    // 2. Native Android anti-cloning & Google Play Integrity verification
    if (request.method === "POST" && path === "/api/verify-integrity") {
      try {
        const body = await request.json();
        const integrityToken = String(body.integrityToken || "").trim();
        const expectedNonce = String(body.nonce || "").trim();
        const pkg = String(body.packageName || env.ALLOWED_PACKAGE || "com.divyajaap.app");
        const allowedPkg = env.ALLOWED_PACKAGE || "com.divyajaap.app";

        // Genuine server-side Google Play Integrity API verification when external OAuth token is configured
        if (env.GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN && integrityToken) {
          if (pkg !== allowedPkg) {
            return jsonResponse({ ok: false, verified: false, error: "PACKAGE_MISMATCH" }, 403, request, env);
          }
          const piRes = await fetch(
            `https://playintegrity.googleapis.com/v1/${encodeURIComponent(allowedPkg)}:decodeIntegrityToken`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${env.GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ integrity_token: integrityToken }),
              signal: AbortSignal.timeout(10000),
            }
          );
          if (!piRes.ok) {
            return jsonResponse({ ok: false, verified: false, error: "PLAY_INTEGRITY_API_FAILED" }, 502, request, env);
          }
          const piData = await piRes.json();
          const payload = piData?.tokenPayloadExternal || {};
          const reqDetails = payload.requestDetails || {};
          const appIntegrity = payload.appIntegrity || {};
          const deviceIntegrity = payload.deviceIntegrity || {};
          const ts = Number(reqDetails.timestampMillis || 0);
          const isFresh = ts > 0 && Math.abs(Date.now() - ts) <= 5 * 60 * 1000;
          const nonceMatches =
            Boolean(expectedNonce) &&
            (reqDetails.nonce === expectedNonce || reqDetails.requestHash === expectedNonce);
          const appRecognized = appIntegrity.appRecognitionVerdict === "PLAY_RECOGNIZED";
          const deviceVerdicts = Array.isArray(deviceIntegrity.deviceRecognitionVerdict)
            ? deviceIntegrity.deviceRecognitionVerdict
            : [];
          const deviceOk = deviceVerdicts.includes("MEETS_DEVICE_INTEGRITY") || deviceVerdicts.includes("MEETS_STRONG_INTEGRITY");

          if (reqDetails.requestPackageName !== allowedPkg || !isFresh || !nonceMatches || !appRecognized || !deviceOk) {
            return jsonResponse(
              {
                ok: false,
                verified: false,
                error: "PLAY_INTEGRITY_VERDICT_REJECTED",
                checks: { pkgMatch: reqDetails.requestPackageName === allowedPkg, isFresh, nonceMatches, appRecognized, deviceOk },
              },
              403,
              request,
              env
            );
          }
          const secret = env.APP_HMAC_SECRET;
          if (!secret) {
            return jsonResponse({ ok: false, verified: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 503, request, env);
          }
          const token = await signHmacToken(secret, { pkg: allowedPkg, iat: Date.now(), exp: Date.now() + 24 * 60 * 60 * 1000, src: "play_integrity" });
          return jsonResponse({ ok: true, verified: true, token, source: "play_integrity" }, 200, request, env);
        }

        const sha = String(body.certSha256 || "").toLowerCase().replace(/:/g, "");
        const debuggable = Boolean(body.debuggable);
        const hooked = Boolean(body.hookDetected);

        const validPkg = pkg === allowedPkg;
        const validSig = ALLOWED_SHA256.includes(sha);
        const passed = validPkg && validSig && !debuggable && !hooked;

        if (!passed) {
          return jsonResponse(
            {
              ok: false,
              verified: false,
              reason: !validPkg
                ? "PACKAGE_MISMATCH"
                : !validSig
                  ? "SIGNATURE_MISMATCH"
                  : debuggable
                    ? "DEBUG_BUILD_BLOCKED"
                    : "HOOK_DETECTED",
            },
            403,
            request,
            env
          );
        }

        // Fail closed: never trust client-supplied JSON as Play Integrity proof.
        if (env.ALLOW_TEST_INTEGRITY_STUB !== "true") {
          return jsonResponse(
            {
              ok: false,
              verified: false,
              error: "PLAY_INTEGRITY_ATTESTATION_REQUIRED",
            },
            501,
            request,
            env
          );
        }

        const secret = env.APP_HMAC_SECRET;
        if (!secret) {
          return jsonResponse({ ok: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 500, request, env);
        }

        const token = await signHmacToken(secret, {
          pkg,
          iat: Date.now(),
          exp: Date.now() + 24 * 60 * 60 * 1000,
        });

        return jsonResponse({ ok: true, verified: true, token }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

    // 3. Server-side purchase / entitlement verification (fail-closed unless Play Billing or test flag configured)
    if (request.method === "POST" && path === "/api/verify-purchase") {
      try {
        const body = await request.json();
        const token = String(body.purchaseToken || "").trim();
        const productId = String(body.productId || "").trim();
        if (!token || !productId || token.length < 16) {
          return jsonResponse({ ok: false, valid: false, error: "INVALID_PURCHASE_DATA" }, 400, request, env);
        }
        // Fail closed: never trust client-supplied JSON as Play Integrity proof.
        if (env.ALLOW_TEST_INTEGRITY_STUB !== "true") {
          return jsonResponse(
            {
              ok: false,
              verified: false,
              error: "PLAY_INTEGRITY_ATTESTATION_REQUIRED",
            },
            501,
            request,
            env
          );
        }

        const secret = env.APP_HMAC_SECRET;
        if (!secret) {
          return jsonResponse({ ok: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 500, request, env);
        }
        if (env.ALLOW_TEST_PURCHASE_STUB !== "true") {
          return jsonResponse({ ok: false, valid: false, error: "PLAY_BILLING_VERIFICATION_REQUIRED" }, 501, request, env);
        }
        const receiptToken = await signHmacToken(secret, {
          productId,
          verifiedAt: Date.now(),
        });
        return jsonResponse({ ok: true, valid: true, receiptToken }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

    // 3b. Razorpay Order Creation (Server-side price authority)
    if (request.method === "POST" && path === "/api/razorpay/create-order") {
      try {
        const keyId = env.RAZORPAY_KEY_ID;
        const keySecret = env.RAZORPAY_KEY_SECRET;
        if (!keyId || !keySecret) {
          return jsonResponse({ ok: false, error: "RAZORPAY_NOT_CONFIGURED" }, 503, request, env);
        }

        const body = await request.json();
        const productId = String(body.productId || "").trim();
        const expectedInr = RAZORPAY_PRODUCT_PRICES_INR[productId];
        if (!expectedInr) {
          return jsonResponse({ ok: false, error: "INVALID_PRODUCT_ID" }, 400, request, env);
        }

        const authHeader = "Basic " + btoa(`${keyId}:${keySecret}`);
        const randSuffix =
          typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID().slice(0, 8)
            : Date.now().toString(36).slice(-6);
        const receipt = `aastha_${productId}_${Date.now()}_${randSuffix}`.slice(0, 40);
        const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: expectedInr * 100,
            currency: "INR",
            receipt,
            notes: {
              productId,
              app: "com.divyajaap.app",
            },
          }),
          signal: AbortSignal.timeout(10000),
        });

        const orderData = await rzpRes.json();
        if (!rzpRes.ok || !orderData?.id) {
          return jsonResponse(
            { ok: false, error: orderData?.error?.description || "RAZORPAY_ORDER_FAILED" },
            502,
            request,
            env
          );
        }

        return jsonResponse({
          ok: true,
          orderId: orderData.id,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          keyId,
          productId,
        }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

    // 3c. Razorpay Payment Signature Verification + Signed Entitlement Token
    if (request.method === "POST" && path === "/api/razorpay/verify-payment") {
      try {
        const keySecret = env.RAZORPAY_KEY_SECRET;
        const hmacSecret = env.APP_HMAC_SECRET;
        if (!keySecret || !hmacSecret) {
          return jsonResponse({ ok: false, error: "RAZORPAY_SECRET_NOT_CONFIGURED" }, 503, request, env);
        }

        const body = await request.json();
        const orderId = String(body.razorpay_order_id || "").trim();
        const paymentId = String(body.razorpay_payment_id || "").trim();
        const signature = String(body.razorpay_signature || "").trim().toLowerCase();
        const productId = String(body.productId || "").trim();

        if (
          !orderId.startsWith("order_") ||
          !paymentId.startsWith("pay_") ||
          !/^[a-f0-9]{64}$/.test(signature) ||
          !RAZORPAY_PRODUCT_PRICES_INR[productId]
        ) {
          return jsonResponse({ ok: false, verified: false, error: "MISSING_OR_INVALID_PAYMENT_FIELDS" }, 400, request, env);
        }

        const expectedSig = await hmacSha256Hex(keySecret, `${orderId}|${paymentId}`);
        if (!timingSafeEqualHex(expectedSig, signature)) {
          return jsonResponse({ ok: false, verified: false, error: "SIGNATURE_MISMATCH" }, 403, request, env);
        }

        // Fail closed: server-side Razorpay API verification is MANDATORY (never skip if keyId missing)
        const keyId = env.RAZORPAY_KEY_ID;
        if (!keyId) {
          return jsonResponse(
            { ok: false, verified: false, error: "RAZORPAY_KEY_ID_NOT_CONFIGURED" },
            503,
            request,
            env
          );
        }
        const authHeader = "Basic " + btoa(`${keyId}:${keySecret}`);
        const [payRes, ordRes] = await Promise.all([
          fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
            headers: { Authorization: authHeader },
            signal: AbortSignal.timeout(10000),
          }),
          fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
            headers: { Authorization: authHeader },
            signal: AbortSignal.timeout(10000),
          }),
        ]);
        if (!payRes.ok || !ordRes.ok) {
          return jsonResponse({ ok: false, verified: false, error: "RAZORPAY_FETCH_FAILED" }, 502, request, env);
        }
        const payData = await payRes.json();
        const ordData = await ordRes.json();
        const expectedPaise = RAZORPAY_PRODUCT_PRICES_INR[productId] * 100;
        if (
          payData.status !== "captured" ||
          payData.currency !== "INR" ||
          payData.order_id !== orderId ||
          payData.amount !== expectedPaise ||
          ordData.amount !== expectedPaise ||
          ordData.notes?.productId !== productId
        ) {
          return jsonResponse({ ok: false, verified: false, error: "PAYMENT_AMOUNT_OR_PRODUCT_MISMATCH" }, 403, request, env);
        }

        // Strongly consistent atomic replay protection via Durable Object (PAYMENT_LOCK_DO),
        // with PAYMENT_KV fallback (eventual consistency) and strict fail-closed 503 if neither is bound.
        let consistencyMode = "stateless_test";
        if (env.PAYMENT_LOCK_DO) {
          const doId = env.PAYMENT_LOCK_DO.idFromName(`rzp:${paymentId}`);
          const stub = env.PAYMENT_LOCK_DO.get(doId);
          const claimRes = await stub.fetch(
            new Request("https://lock.internal/claim", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ key: `rzp:${paymentId}`, orderId, productId, at: Date.now() }),
            })
          );
          if (claimRes.status === 409) {
            return jsonResponse({ ok: false, verified: false, error: "DUPLICATE_PAYMENT_REPLAY" }, 409, request, env);
          }
          if (!claimRes.ok) {
            return jsonResponse({ ok: false, verified: false, error: "REPLAY_LOCK_ERROR" }, 503, request, env);
          }
          consistencyMode = "durable_object_atomic";
          if (env.PAYMENT_KV) {
            await env.PAYMENT_KV.put(`rzp:${paymentId}`, JSON.stringify({ orderId, productId, at: Date.now() }), {
              expirationTtl: 60 * 60 * 24 * 400,
            });
          }
        } else if (!env.PAYMENT_KV) {
          if (env.ALLOW_STATELESS_TEST_MODE !== "true") {
            return jsonResponse({ ok: false, verified: false, error: "REPLAY_STORE_NOT_CONFIGURED" }, 503, request, env);
          }
        } else {
          const replayKey = `rzp:${paymentId}`;
          const existing = await env.PAYMENT_KV.get(replayKey);
          if (existing) {
            return jsonResponse({ ok: false, verified: false, error: "DUPLICATE_PAYMENT_REPLAY" }, 409, request, env);
          }
          await env.PAYMENT_KV.put(replayKey, JSON.stringify({ orderId, productId, at: Date.now() }), {
            expirationTtl: 60 * 60 * 24 * 400,
          });
          consistencyMode = "kv_eventual";
        }

        const now = Date.now();
        const entitlementToken = await signHmacToken(hmacSecret, {
          productId,
          orderId,
          paymentId,
          verifiedAt: now,
          exp: now + 1000 * 60 * 60 * 24 * 365,
        });

        return jsonResponse({
          ok: true,
          verified: true,
          productId,
          orderId,
          paymentId,
          consistencyMode,
          entitlementToken,
        }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, verified: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

    // 3d. Server-Side Entitlement Token Verification (authoritative check before paid feature delivery)
    if (request.method === "POST" && path === "/api/razorpay/verify-entitlement") {
      try {
        const hmacSecret = env.APP_HMAC_SECRET;
        if (!hmacSecret) {
          return jsonResponse({ ok: false, verified: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 503, request, env);
        }
        const body = await request.json();
        const productId = String(body.productId || "").trim();
        const entitlementToken = String(body.entitlementToken || "").trim();
        if (!RAZORPAY_PRODUCT_PRICES_INR[productId] || !entitlementToken.includes(".")) {
          return jsonResponse({ ok: false, verified: false, error: "INVALID_ENTITLEMENT_PARAMS" }, 400, request, env);
        }
        const [payloadB64, sigHex] = entitlementToken.split(".");
        if (!payloadB64 || !/^[a-f0-9]{64}$/.test(sigHex || "")) {
          return jsonResponse({ ok: false, verified: false, error: "MALFORMED_TOKEN" }, 400, request, env);
        }
        const expectedSig = await hmacSha256Hex(hmacSecret, payloadB64);
        if (!timingSafeEqualHex(expectedSig, sigHex)) {
          return jsonResponse({ ok: false, verified: false, error: "TOKEN_SIGNATURE_INVALID" }, 403, request, env);
        }
        const decoded = JSON.parse(base64ToUtf8(payloadB64));
        if (decoded.productId !== productId || typeof decoded.verifiedAt !== "number") {
          return jsonResponse({ ok: false, verified: false, error: "PRODUCT_MISMATCH" }, 403, request, env);
        }
        if (typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
          return jsonResponse({ ok: false, verified: false, error: "TOKEN_EXPIRED" }, 403, request, env);
        }
        if (env.PAYMENT_LOCK_DO && decoded.orderId) {
          const revStub = env.PAYMENT_LOCK_DO.get(env.PAYMENT_LOCK_DO.idFromName(`order:${decoded.orderId}`));
          const revRes = await revStub.fetch(
            new Request("https://lock.internal/check-revoked", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: decoded.orderId }),
            })
          );
          if (revRes.ok) {
            const revData = await revRes.json();
            if (revData?.revoked) {
              return jsonResponse({ ok: false, verified: false, error: "ENTITLEMENT_REVOKED_BY_REFUND" }, 403, request, env);
            }
          }
        }
        if (env.PAYMENT_KV && decoded.orderId) {
          const revoked = await env.PAYMENT_KV.get(`revoked:${decoded.orderId}`);
          if (revoked) {
            return jsonResponse({ ok: false, verified: false, error: "ENTITLEMENT_REVOKED_BY_REFUND" }, 403, request, env);
          }
        }
        return jsonResponse({ ok: true, verified: true, productId, orderId: decoded.orderId || null }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, verified: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

    // 3e. Razorpay Server-to-Server Webhook Verification
    if (request.method === "POST" && path === "/api/razorpay/webhook") {
      try {
        const webhookSecret = env.RAZORPAY_WEBHOOK_SECRET;
        if (!webhookSecret) {
          return jsonResponse({ ok: false, error: "WEBHOOK_SECRET_NOT_CONFIGURED" }, 503, request, env);
        }
        const rawBody = await request.text();
        const rzpSig = (request.headers.get("X-Razorpay-Signature") || "").trim().toLowerCase();
        if (!/^[a-f0-9]{64}$/.test(rzpSig)) {
          return jsonResponse({ ok: false, error: "MISSING_WEBHOOK_SIGNATURE" }, 400, request, env);
        }
        const expected = await hmacSha256Hex(webhookSecret, rawBody);
        if (!timingSafeEqualHex(expected, rzpSig)) {
          return jsonResponse({ ok: false, error: "INVALID_WEBHOOK_SIGNATURE" }, 403, request, env);
        }
        // Fail closed on webhooks if neither PAYMENT_LOCK_DO nor PAYMENT_KV is bound in production
        if (!env.PAYMENT_LOCK_DO && !env.PAYMENT_KV && env.ALLOW_STATELESS_TEST_MODE !== "true") {
          return jsonResponse({ ok: false, error: "REPLAY_STORE_NOT_CONFIGURED" }, 503, request, env);
        }
        // Process verified webhook events idempotently
        const evt = JSON.parse(rawBody || "{}");
        const eventName = String(evt.event || "");
        const paymentEntity = evt?.payload?.payment?.entity;
        const refundEntity = evt?.payload?.refund?.entity;
        const eventId = request.headers.get("X-Razorpay-Event-Id") || `${eventName}:${paymentEntity?.id || refundEntity?.id || Date.now()}`;
        const ordIdForRefund = paymentEntity?.order_id || refundEntity?.order_id;
        if (eventName === "refund.processed" && ordIdForRefund && env.PAYMENT_LOCK_DO) {
          const revStub = env.PAYMENT_LOCK_DO.get(env.PAYMENT_LOCK_DO.idFromName(`order:${ordIdForRefund}`));
          await revStub.fetch(
            new Request("https://lock.internal/revoke", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: ordIdForRefund, refundId: refundEntity?.id || null, at: Date.now() }),
            })
          );
        }
        if (env.PAYMENT_KV) {
          const seenKey = `wh:${eventId}`;
          if (await env.PAYMENT_KV.get(seenKey)) {
            return jsonResponse({ ok: true, duplicate: true }, 200, request, env);
          }
          if (eventName === "payment.captured" && paymentEntity?.order_id) {
            await env.PAYMENT_KV.put(
              `order:${paymentEntity.order_id}`,
              JSON.stringify({ status: "captured", paymentId: paymentEntity.id, amount: paymentEntity.amount, at: Date.now() }),
              { expirationTtl: 60 * 60 * 24 * 90 }
            );
          } else if (eventName === "payment.failed" && paymentEntity?.order_id) {
            await env.PAYMENT_KV.put(
              `order:${paymentEntity.order_id}`,
              JSON.stringify({ status: "failed", paymentId: paymentEntity.id, at: Date.now() }),
              { expirationTtl: 60 * 60 * 24 * 30 }
            );
          } else if (eventName === "refund.processed" && (refundEntity?.payment_id || paymentEntity?.order_id || refundEntity?.order_id)) {
            const ordId = paymentEntity?.order_id || refundEntity?.order_id;
            if (ordId) {
              await env.PAYMENT_KV.put(
                `revoked:${ordId}`,
                JSON.stringify({ refundId: refundEntity?.id || null, at: Date.now() }),
                { expirationTtl: 60 * 60 * 24 * 400 }
              );
            }
          }
          await env.PAYMENT_KV.put(seenKey, "1", { expirationTtl: 60 * 60 * 24 * 400 });
        }
        return jsonResponse({ ok: true, received: true, event: eventName }, 200, request, env);
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_WEBHOOK" }, 400, request, env);
      }
    }

    // 4. Scripture proxy (avoids exposing internal/upstream keys on client)
    if (request.method === "GET" && path === "/api/scripture") {
      const bookId = url.searchParams.get("bookId") || "";
      const chapter = url.searchParams.get("chapter") || "1";
      if (!/^[a-z0-9_-]+$/i.test(bookId) || !/^\d+$/.test(chapter)) {
        return jsonResponse({ ok: false, error: "INVALID_PARAMS" }, 400, request, env);
      }
      const upstream = `https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/public/data/scriptures/${bookId}/chapter_${chapter}.json`;
      try {
        const res = await fetch(upstream, { signal: AbortSignal.timeout(15000) });
        if (!res.ok) {
          return jsonResponse({ ok: false, error: "SCRIPTURE_NOT_FOUND" }, res.status, request, env);
        }
        const text = await res.text();
        return new Response(text, {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            ...getCorsHeaders(request, env),
          },
        });
      } catch {
        return jsonResponse({ ok: false, error: "SCRIPTURE_UPSTREAM_UNAVAILABLE" }, 502, request, env);
      }
    }

    // 5. Server-side translation endpoint (Cloudflare Workers AI free tier -> safe fallback)
    if (request.method === "POST" && path === "/api/translate") {
      const origin = (request.headers.get("Origin") || "").trim();
      const cors = getCorsHeaders(request, env);
      if (origin && !cors["Access-Control-Allow-Origin"]) {
        return jsonResponse({ ok: false, error: "ORIGIN_NOT_ALLOWED" }, 403, request, env);
      }
      try {
        const body = await request.json();
        const text = String(body.text || "").trim().slice(0, 2000);
        const sourceLang = String(body.sourceLang || "hi").slice(0, 10).toLowerCase();
        const targetLang = String(body.targetLang || "hi").slice(0, 10).toLowerCase();
        if (!/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(targetLang)) {
          return jsonResponse({ ok: false, error: "INVALID_TARGET_LANG" }, 400, request, env);
        }
        if (!text) {
          return jsonResponse({ ok: false, error: "EMPTY_TEXT" }, 400, request, env);
        }

        // Zero-cost reusable cache check BEFORE any AI or external call
        const cacheKey = `${sourceLang}:${targetLang}:${text}`;
        const cached = getCachedTranslation(cacheKey);
        if (cached) {
          return jsonResponse({
            ok: true,
            translatedText: cached.translatedText,
            sourceLang,
            targetLang,
            provider: cached.provider,
            verificationStatus: cached.verificationStatus,
            cacheHit: true,
          }, 200, request, env);
        }

        // Priority 1: Cloudflare Workers AI @cf/meta/m2m100-1.2b (24/7 edge inference, strictly capped free tier)
        // STRICT QUALITY GATE: Only languages verified accurate on real Gita benchmarks.
        // gu, pa, ta, kn, or, ne hallucinated on m2m100-1.2b and are BLOCKED to protect scripture integrity.
        const M2M_SUPPORTED = new Set(["hi", "en", "bn", "mr", "ml"]);
        if (env.AI && M2M_SUPPORTED.has(targetLang) && M2M_SUPPORTED.has(sourceLang) && sourceLang !== targetLang) {
          const quota = checkAndIncrementDailyAiQuota(env);
          if (quota.allowed) {
            try {
              const aiRes = await env.AI.run("@cf/meta/m2m100-1.2b", {
                text,
                source_lang: sourceLang,
                target_lang: targetLang
              });
              const aiText = String(aiRes?.translated_text || "").trim();
              if (aiText && aiText !== text) {
                const entry = {
                  translatedText: aiText,
                  provider: "cloudflare_workers_ai_m2m100_1_2b",
                  verificationStatus: "MACHINE_TRANSLATED_UNVERIFIED",
                };
                setCachedTranslation(cacheKey, entry);
                return jsonResponse({
                  ok: true,
                  ...entry,
                  sourceLang,
                  targetLang,
                  cacheHit: false,
                }, 200, request, env);
              }
            } catch {
              // Fall through cleanly to permitted free fallback
            }
          }
        }

        // Priority 2: Safe fallback via translate.googleapis.com (unauthenticated free endpoint only; never paid API)
        if (String(env?.ALLOW_PAID_API ?? "false").toLowerCase() === "true") {
          return jsonResponse({ ok: false, error: "PAID_API_FORBIDDEN", verificationStatus: "TRANSLATION_PENDING" }, 403, request, env);
        }
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
          targetLang
        )}&dt=t&q=${encodeURIComponent(text)}`;
        const gRes = await fetch(gUrl, { signal: AbortSignal.timeout(10000) });
        if (gRes.ok) {
          const data = await gRes.json();
          const translated = Array.isArray(data?.[0])
            ? data[0].map((part) => part[0]).join("").trim()
            : "";
          if (translated && translated !== text) {
            const entry = {
              translatedText: translated,
              provider: "google_gtx_fallback",
              verificationStatus: "MACHINE_TRANSLATED_UNVERIFIED",
            };
            setCachedTranslation(cacheKey, entry);
            return jsonResponse({
              ok: true,
              ...entry,
              sourceLang,
              targetLang,
              cacheHit: false,
            }, 200, request, env);
          }
        }
        return jsonResponse({
          ok: false,
          error: "TRANSLATE_UNAVAILABLE",
          verificationStatus: "TRANSLATION_PENDING"
        }, 502, request, env);
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400, request, env);
      }
    }

      return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404, request, env);
    } catch {
      return jsonResponse({ ok: false, error: "INTERNAL_ERROR" }, 500, request, env);
    }
  },
};

/**
 * Strongly consistent Cloudflare Durable Object for atomic payment replay locking
 * and refund revocation checks. Each payment/order ID maps to a single-threaded instance.
 */
export class PaymentReplayLock {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/claim") {
      const { key, orderId, productId, at } = await request.json();
      const existing = await this.state.storage.get(key);
      if (existing) {
        return new Response(JSON.stringify({ ok: false, duplicate: true }), {
          status: 409,
          headers: { "Content-Type": "application/json" },
        });
      }
      await this.state.storage.put(key, { orderId, productId, at: at || Date.now() });
      return new Response(JSON.stringify({ ok: true, claimed: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (request.method === "POST" && url.pathname === "/revoke") {
      const { orderId, refundId, at } = await request.json();
      await this.state.storage.put(`revoked:${orderId}`, { refundId: refundId || null, at: at || Date.now() });
      return new Response(JSON.stringify({ ok: true, revoked: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (request.method === "POST" && url.pathname === "/check-revoked") {
      const { orderId } = await request.json();
      const entry = await this.state.storage.get(`revoked:${orderId}`);
      return new Response(JSON.stringify({ ok: true, revoked: Boolean(entry) }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response("Not Found", { status: 404 });
  }
}
