# Security headers for calcrely.com (Cloudflare)

GitHub Pages cannot send custom response headers (it ignores `_headers`) and always sends
`Access-Control-Allow-Origin: *`. calcrely.com DNS is already on Cloudflare, so the headers are added there:

1. Cloudflare → DNS: switch the `calcrely.com` and `www` records to **Proxied** (orange cloud).
   SSL/TLS mode: **Full (strict)** (GitHub Pages has a valid certificate).
2. Rules → Transform Rules → **Modify Response Header** → rule "Calcrely security", applies to all requests:
   - Set `Strict-Transport-Security` = `max-age=31536000; includeSubDomains`
   - Set `X-Content-Type-Options` = `nosniff`
   - Set `Referrer-Policy` = `strict-origin-when-cross-origin`
   - Set `Permissions-Policy` = `camera=(), geolocation=(), payment=(), usb=(), interest-cohort=(), microphone=(self)`
   - Set `Cross-Origin-Opener-Policy` = `same-origin-allow-popups`
   - Set `Content-Security-Policy` = `object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`
   - Set `Content-Security-Policy-Report-Only` = (copy the value from `_headers`)
3. Second rule "No CORS on HTML": when `http.request.uri.path` does not end in `.js`, `.css`, `.woff2`, `.png`,
   `.svg`, `.json`, `.webmanifest` → **Remove** `Access-Control-Allow-Origin`.
4. Third rule "Font cache": path starts with `/assets/fonts/` → Set `Cache-Control` = `public, max-age=31536000, immutable`.
5. Fourth rule "Versioned bundles": path starts with `/js/` **and** the query contains `v=` → Set `Cache-Control` =
   `public, max-age=31536000, immutable`. These files are rebuilt with a new `?v=<content hash>` whenever
   calculators.js changes (`.github/seo/jsbuild/build.py`), so a stale copy can never be served. Old names stay on the
   normal GitHub Pages cache (10 min).

Not used on purpose: `X-Frame-Options` / `frame-ancestors` — calculators are embedded on other sites
through the `?embed=` widgets (widgets.html), and those headers would break every widget.

Until step 1 is done, pages carry the parts that work as `<meta>`:
`Content-Security-Policy` (object-src, base-uri, form-action, upgrade-insecure-requests) and `referrer`.
