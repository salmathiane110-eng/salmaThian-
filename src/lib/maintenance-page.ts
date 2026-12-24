function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character] ?? character;
  });
}

export function isMaintenanceExemptPath(pathname: string) {
  const exemptPrefixes = ["/admin", "/_", "/api", "/auth", "/images", "/assets", "/.well-known"];
  const exemptPaths = ["/favicon.ico", "/robots.txt", "/sitemap.xml"];

  return (
    exemptPrefixes.some((prefix) => pathname.startsWith(prefix)) || exemptPaths.includes(pathname)
  );
}

export function renderMaintenancePage(message: string) {
  const safeMessage = escapeHtml(message);

  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>Portfolio en maintenance — Thiané Gningue</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="https://fonts.cdnfonts.com/css/butler" />
    <style>
      :root {
        color-scheme: light;
        --wine: #74404f;
        --blush: #efd9d8;
        --cream: #f8f1ed;
        --accent: #a96d78;
        --ink: #30272a;
      }
      * { box-sizing: border-box; }
      body {
        min-height: 100vh;
        margin: 0;
        display: grid;
        place-items: center;
        overflow: hidden;
        background:
          radial-gradient(circle at 15% 15%, rgba(239,217,216,.85), transparent 34%),
          radial-gradient(circle at 85% 85%, rgba(169,109,120,.18), transparent 40%),
          var(--cream);
        color: var(--ink);
        font-family: "Plus Jakarta Sans", sans-serif;
      }
      main {
        width: min(92vw, 720px);
        border: 1px solid rgba(116,64,79,.16);
        border-radius: 24px;
        background: rgba(255,251,249,.88);
        padding: clamp(32px, 7vw, 72px);
        text-align: center;
        box-shadow: 0 24px 70px rgba(116,64,79,.12);
      }
      .mark {
        display: inline-grid;
        width: 58px;
        height: 58px;
        place-items: center;
        border-radius: 50%;
        background: var(--blush);
        color: var(--wine);
        font: 400 28px "Butler", serif;
      }
      p { margin: 0; }
      .eyebrow {
        margin-top: 24px;
        color: var(--accent);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: .18em;
        text-transform: uppercase;
      }
      h1 {
        margin: 12px 0 18px;
        color: var(--wine);
        font: 400 clamp(42px, 8vw, 74px)/.96 "Butler", serif;
      }
      .message {
        max-width: 560px;
        margin: 0 auto;
        color: #68585d;
        font-size: clamp(15px, 2vw, 18px);
        line-height: 1.75;
      }
      .rule {
        width: 72px;
        height: 1px;
        margin: 28px auto 0;
        background: var(--accent);
      }
      @media (prefers-reduced-motion: reduce) {
        * { scroll-behavior: auto !important; }
      }
    </style>
  </head>
  <body>
    <main>
      <span class="mark" aria-hidden="true">S</span>
      <p class="eyebrow">Portfolio en maintenance</p>
      <h1>Nous revenons bientôt</h1>
      <p class="message">${safeMessage}</p>
      <div class="rule" aria-hidden="true"></div>
    </main>
  </body>
</html>`;
}
