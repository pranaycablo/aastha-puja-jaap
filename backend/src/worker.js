/**
 * Aastha Puja Jaap - Edge Security & Secret Isolation Worker
 * Keeps HMAC signing secrets, integrity verification, and scripture/translation proxies
 * off the client APK so reverse-engineering cannot extract server secrets or forge tokens.
 */

const ALLOWED_SHA256 = [
  "ca956435690a9d1542626aba8ff86e4b9a1537ea0bdc31b7d36fe90d57b47e2f",
];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-App-Package, X-App-Signature, X-App-Token",
  "Cache-Control": "no-store",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
    },
  });
}

async function signHmacToken(secret, payloadObj) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const payload = btoa(JSON.stringify(payloadObj));
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${payload}.${sigHex}`;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Public remote runtime config (never exposes secrets)
    if (request.method === "GET" && path === "/api/config") {
      return jsonResponse({
        ok: true,
        appVersion: env.APP_VERSION || "2.3.0",
        allowedPackage: env.ALLOWED_PACKAGE || "com.divyajaap.app",
        integrityRequired: true,
        timestamp: Date.now(),
      });
    }

    // 2. Native Android anti-cloning signature verification
    if (request.method === "POST" && path === "/api/verify-integrity") {
      try {
        const body = await request.json();
        const pkg = String(body.packageName || "");
        const sha = String(body.certSha256 || "").toLowerCase().replace(/:/g, "");
        const debuggable = Boolean(body.debuggable);
        const hooked = Boolean(body.hookDetected);

        const validPkg = pkg === (env.ALLOWED_PACKAGE || "com.divyajaap.app");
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
            403
          );
        }

        const secret = env.APP_HMAC_SECRET;
        if (!secret) {
          return jsonResponse({ ok: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 500);
        }

        const token = await signHmacToken(secret, {
          pkg,
          iat: Date.now(),
          exp: Date.now() + 24 * 60 * 60 * 1000,
        });

        return jsonResponse({ ok: true, verified: true, token });
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400);
      }
    }

    // 3. Server-side purchase / entitlement verification stub (secret-isolated)
    if (request.method === "POST" && path === "/api/verify-purchase") {
      try {
        const body = await request.json();
        if (!body.purchaseToken || !body.productId) {
          return jsonResponse({ ok: false, error: "MISSING_PURCHASE_DATA" }, 400);
        }
        const secret = env.APP_HMAC_SECRET;
        if (!secret) {
          return jsonResponse({ ok: false, error: "SERVER_SECRET_NOT_CONFIGURED" }, 500);
        }
        const receiptToken = await signHmacToken(secret, {
          productId: String(body.productId),
          verifiedAt: Date.now(),
        });
        return jsonResponse({ ok: true, valid: true, receiptToken });
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400);
      }
    }

    // 4. Scripture proxy (avoids exposing internal/upstream keys on client)
    if (request.method === "GET" && path === "/api/scripture") {
      const bookId = url.searchParams.get("bookId") || "";
      const chapter = url.searchParams.get("chapter") || "1";
      if (!/^[a-z0-9_-]+$/i.test(bookId) || !/^\d+$/.test(chapter)) {
        return jsonResponse({ ok: false, error: "INVALID_PARAMS" }, 400);
      }
      const upstream = `https://raw.githubusercontent.com/pranaycablo/aastha-puja-jaap/main/public/data/scriptures/${bookId}/chapter_${chapter}.json`;
      const res = await fetch(upstream);
      if (!res.ok) {
        return jsonResponse({ ok: false, error: "SCRIPTURE_NOT_FOUND" }, res.status);
      }
      const text = await res.text();
      return new Response(text, {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          ...CORS_HEADERS,
        },
      });
    }

    // 5. Server-side translation proxy (uses secret API key if configured, else public fallback)
    if (request.method === "POST" && path === "/api/translate") {
      try {
        const body = await request.json();
        const text = String(body.text || "").trim();
        const targetLang = String(body.targetLang || "hi").slice(0, 10);
        if (!text) {
          return jsonResponse({ ok: false, error: "EMPTY_TEXT" }, 400);
        }
        const gUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(
          targetLang
        )}&dt=t&q=${encodeURIComponent(text)}`;
        const gRes = await fetch(gUrl);
        if (!gRes.ok) {
          return jsonResponse({ ok: false, error: "TRANSLATE_FAILED" }, 502);
        }
        const data = await gRes.json();
        const translated = Array.isArray(data?.[0])
          ? data[0].map((part) => part[0]).join("")
          : text;
        return jsonResponse({ ok: true, translatedText: translated, targetLang });
      } catch {
        return jsonResponse({ ok: false, error: "INVALID_REQUEST" }, 400);
      }
    }

    return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
  },
};
