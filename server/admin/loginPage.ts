const ERROR_MESSAGES: Record<string, string> = {
  invalid: 'Incorrect username or password.',
  missing: 'Enter both your username and password.',
  disabled: 'This admin account is disabled.',
  unavailable: 'Sign-in is temporarily unavailable. Please try again.',
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderLoginPage(input: {
  error?: string | null;
  next?: string | null;
}): string {
  const errorMessage = input.error
    ? ERROR_MESSAGES[input.error] ?? ERROR_MESSAGES.unavailable
    : null;
  const nextPath = input.next ?? '/game/dashboard';

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Sign in · Slay the Trash Admin</title>
    <style>
      :root {
        color-scheme: light;
        --page: #f6f8f3;
        --surface: #ffffff;
        --surface-quiet: #fafbf9;
        --border: #dde5dc;
        --text: #17241c;
        --muted: #718078;
        --forest: #10291f;
        --forest-soft: #1b3b2c;
        --lime: #b9e64b;
        --danger: #b54838;
        --danger-bg: #fff4f0;
        --danger-border: #efcbc2;
      }

      @media (prefers-color-scheme: dark) {
        :root {
          color-scheme: dark;
          --page: #0b1712;
          --surface: #10221a;
          --surface-quiet: #0d1c15;
          --border: #1f3a2c;
          --text: #e8f0e9;
          --muted: #93a89b;
          --forest: #091710;
          --forest-soft: #1b3b2c;
          --lime: #b9e64b;
          --danger: #e08f7f;
          --danger-bg: rgba(217, 121, 102, 0.12);
          --danger-border: rgba(217, 121, 102, 0.34);
        }
      }

      * { box-sizing: border-box; }

      html, body { min-height: 100%; }

      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 28px 16px;
        background: var(--page);
        color: var(--text);
        font-family: "Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
        -webkit-font-smoothing: antialiased;
      }

      .shell {
        width: 100%;
        max-width: 400px;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 0 22px 2px;
      }

      .mark {
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        flex-shrink: 0;
        border-radius: 7px;
        background: var(--lime);
        color: var(--forest);
      }

      .brand-name {
        margin: 0;
        font-size: 15px;
        font-weight: 650;
        line-height: 1.2;
      }

      .brand-subtitle {
        margin: 3px 0 0;
        color: var(--muted);
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.13em;
        line-height: 1;
        text-transform: uppercase;
      }

      .card {
        padding: 28px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface);
      }

      .eyebrow {
        margin: 0 0 8px;
        color: var(--muted);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }

      h1 {
        margin: 0;
        font-size: 24px;
        font-weight: 650;
        letter-spacing: -0.025em;
        line-height: 1.2;
      }

      .intro {
        margin: 8px 0 22px;
        color: var(--muted);
        font-size: 13px;
        line-height: 1.55;
      }

      .error {
        margin: 0 0 18px;
        padding: 10px 12px;
        border: 1px solid var(--danger-border);
        border-radius: 6px;
        background: var(--danger-bg);
        color: var(--danger);
        font-size: 12px;
        line-height: 1.45;
      }

      label {
        display: block;
        margin: 0 0 7px;
        color: var(--muted);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .field { margin-bottom: 16px; }

      input[type="text"],
      input[type="password"] {
        width: 100%;
        height: 38px;
        padding: 0 11px;
        border: 1px solid var(--border);
        border-radius: 7px;
        outline: none;
        background: var(--surface);
        color: var(--text);
        font: inherit;
        font-size: 13px;
      }

      input[type="text"]:focus,
      input[type="password"]:focus {
        border-color: var(--lime);
        box-shadow: 0 0 0 3px rgba(185, 230, 75, 0.18);
      }

      button {
        width: 100%;
        height: 38px;
        margin-top: 3px;
        border: 1px solid var(--forest-soft);
        border-radius: 7px;
        background: var(--forest-soft);
        color: #f7fbf3;
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }

      button:hover { background: #244d38; }

      .footnote {
        margin: 18px 0 0;
        padding-top: 16px;
        border-top: 1px solid var(--border);
        color: var(--muted);
        font-size: 11px;
        line-height: 1.5;
      }

      @media (max-width: 420px) {
        .card { padding: 22px 18px; }
      }
    </style>
  </head>
  <body>
    <main class="shell">
      <div class="brand">
        <div class="mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="m7 19-4-2 2-4.5" />
            <path d="m17 19 4-2-2-4.5" />
            <path d="M7 19h10" />
            <path d="m5 12.5 3-5" />
            <path d="M19 12.5 16 7.5" />
            <path d="M8 7.5h8" />
            <path d="m10 5.5 2-3 2 3" />
          </svg>
        </div>
        <div>
          <p class="brand-name">Slay the Trash</p>
          <p class="brand-subtitle">Admin Console</p>
        </div>
      </div>

      <section class="card" aria-labelledby="sign-in-title">
        <p class="eyebrow">Restricted access</p>
        <h1 id="sign-in-title">Sign in</h1>
        <p class="intro">Use your admin account to open the console.</p>
        ${
          errorMessage
            ? `<p class="error" role="alert">${escapeHtml(errorMessage)}</p>`
            : ''
        }
        <form method="post" action="/api/admin/login">
          <input type="hidden" name="next" value="${escapeHtml(nextPath)}" />
          <div class="field">
            <label for="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
              required
              autofocus
            />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="current-password"
              required
            />
          </div>
          <button type="submit">Sign in</button>
        </form>
        <p class="footnote">Administrators only. All sign-in and account changes are recorded in the activity log.</p>
      </section>
    </main>
  </body>
</html>`;
}
