import { describe, expect, it } from 'vitest';

import { renderLoginPage } from './loginPage';

describe('admin sign-in page', () => {
  it('renders a self-contained sign-in form without a script bundle', () => {
    const html = renderLoginPage({ next: '/game/dashboard' });

    expect(html).toContain('action="/api/admin/login"');
    expect(html).toContain('name="username"');
    expect(html).toContain('name="password"');
    expect(html).toContain('name="next" value="/game/dashboard"');
    expect(html).not.toContain('<script');
  });

  it('shows a friendly error for an invalid sign-in', () => {
    expect(renderLoginPage({ error: 'invalid' })).toContain(
      'Incorrect username or password.',
    );
  });

  it('escapes the next path before placing it in HTML', () => {
    const html = renderLoginPage({
      next: '"/><script>alert(1)</script>',
    });

    expect(html).not.toContain('"><script>');
    expect(html).toContain('&quot;/&gt;&lt;script&gt;');
  });
});
