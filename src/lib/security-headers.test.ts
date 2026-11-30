import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import nextConfig from '../../next.config.mjs';

/**
 * The admin panel exposes destructive actions (cancel order, reset staff
 * passwords, change credentials). Without X-Frame-Options / frame-ancestors
 * the whole app can be iframed by a hostile page for clickjacking.
 * next.config.js is the single place these headers ship from.
 */
describe('next.config security headers', () => {
  it('sends X-Frame-Options SAMEORIGIN on every route', async () => {
    assert.equal(typeof nextConfig.headers, 'function', 'next.config defines a headers() block');
    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === '/(.*)');
    assert.ok(globalRule, 'a global /(.*) header rule exists');
    const xfo = globalRule.headers.find(
      (h) => h.key.toLowerCase() === 'x-frame-options'
    );
    assert.ok(xfo, 'X-Frame-Options header is present on every route');
    assert.match(xfo.value.toUpperCase(), /^(DENY|SAMEORIGIN)$/);
  });

  it('sends a Content-Security-Policy with anti-injection directives on every route', async () => {
    const rules = await nextConfig.headers!();
    const globalRule = rules.find((r) => r.source === '/(.*)');
    assert.ok(globalRule, 'a global /(.*) header rule exists');
    const csp = globalRule.headers.find(
      (h) => h.key.toLowerCase() === 'content-security-policy'
    );
    assert.ok(csp, 'Content-Security-Policy header is present on every route');
    for (const directive of [
      "default-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ]) {
      assert.ok(csp.value.includes(directive), `CSP includes ${directive}`);
    }
    // image policy mirrors next.config images.remotePatterns so admin-picked
    // Unsplash presets keep rendering even when the optimizer is bypassed
    assert.ok(csp.value.includes('https://images.unsplash.com'), 'CSP img-src allows the configured Unsplash host');
    // script-src is intentionally not restricted: nonce-based script CSP needs
    // per-request nonces on prerendered pages, which Next 14 does not apply.
    assert.ok(!/script-src[^;]*nonce/.test(csp.value), 'no half-applied nonce in script-src');
  });
  it('never ships unsafe-eval in script-src when NODE_ENV is production', async () => {
    const prev = process.env.NODE_ENV;
    const env = process.env as Record<string, string | undefined>;
    try {
      env.NODE_ENV = 'production';
      // query string forces a fresh evaluation of the config module
      const mod = await import(`../../next.config.mjs?prod=${Date.now()}`);
      const rules = await mod.default.headers();
      const csp = rules
        .find((r: { source: string }) => r.source === '/(.*)')
        .headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value as string;
      const scriptSrc = csp.split('; ').find((d) => d.startsWith('script-src')) ?? '';
      assert.ok(scriptSrc.length > 0, 'script-src directive present');
      assert.ok(!scriptSrc.includes('unsafe-eval'), 'production script-src has no unsafe-eval');
    } finally {
      if (prev === undefined) delete env.NODE_ENV;
      else env.NODE_ENV = prev;
    }
  });
});
