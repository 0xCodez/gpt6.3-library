// "Follow on X" card (adapted from robotics-lab-app) in the bottom-right corner. Self-contained: injects its own styles and markup.
// Shows as soon as the page is up, can be closed, and stays away for a while after closing or following.
// Options come from the <script> tag:  data-handle="0xMovez"  data-theme="dark|light"  data-bottom="CSS length"  data-avatar="image url" (falls back to the robot icon if the file is missing)
// Test switches:  ?follow=1 shows it at once and ignores the "closed" memory ·  ?follow=0 never shows it.
(() => {
  const me = document.currentScript || [...document.querySelectorAll('script[src*="follow.js"]')].pop();
  const opt = (me && me.dataset) || {}, q = new URLSearchParams(location.search), force = q.get('follow');
  if (force === '0' || q.get('ui') === '0') return;
  const HANDLE = opt.handle || '0xMovez', URL_ = `https://x.com/${HANDLE}`, KEY = 'follow.card.until';
  const now = Date.now(), day = 864e5;
  let until = 0; try { until = +localStorage.getItem(KEY) || 0; } catch {}
  if (force !== '1' && until > now) return;
  const snooze = (days) => { try { localStorage.setItem(KEY, String(Date.now() + days * day)); } catch {} };

  const dark = opt.theme ? opt.theme === 'dark' : (() => { const m = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || [255, 255, 255]; return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128; })();
  const css = `
.fw-card{--fw-bg:${dark ? 'rgba(18,20,24,.92)' : '#ffffff'};--fw-ink:${dark ? '#eceff3' : '#0d0d0d'};--fw-muted:${dark ? '#9aa2af' : '#6b6b6b'};--fw-line:${dark ? 'rgba(255,255,255,.14)' : '#e7e7e7'};--fw-btn:${dark ? '#ff6a00' : '#0d0d0d'};--fw-btn-ink:${dark ? '#140900' : '#ffffff'};
  position:fixed;right:16px;bottom:var(--fw-bottom,16px);z-index:60;width:min(360px,calc(100vw - 24px));box-sizing:border-box;padding:16px 16px 14px;border-radius:${dark ? '8px' : '18px'};
  background:var(--fw-bg);color:var(--fw-ink);border:1px solid var(--fw-line);box-shadow:0 18px 50px rgba(0,0,0,${dark ? '.55' : '.18'});backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
  font:14px/1.45 "Inter","Inter Tight","Segoe UI",system-ui,sans-serif;opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1)}
.fw-card.in{opacity:1;transform:none;pointer-events:auto}
${dark ? '.fw-card::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;border-radius:8px 8px 0 0;background:repeating-linear-gradient(-45deg,#ff6a00 0 10px,#15171a 10px 20px)}' : ''}
.fw-head{display:flex;align-items:center;gap:11px;padding-right:26px}
.fw-ava{flex:none;width:42px;height:42px;border-radius:${dark ? '6px' : '50%'};display:grid;place-items:center;background:${dark ? '#0b0d10' : '#1d1b16'};color:${dark ? '#ff6a00' : '#fbf8f1'};border:1px solid var(--fw-line)}
.fw-ava{position:relative;overflow:hidden}.fw-ava svg{width:24px;height:24px}.fw-ava img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fw-who b{display:block;font-weight:700;font-size:15px;line-height:1.2}
.fw-who span{display:block;font-size:12.5px;color:var(--fw-muted);margin-top:2px}
.fw-x{position:absolute;right:8px;top:${dark ? '11px' : '8px'};width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:var(--fw-muted);font:400 20px/1 system-ui,sans-serif;cursor:pointer}
.fw-x:hover{color:var(--fw-ink);background:var(--fw-line)}
.fw-title{margin:13px 0 5px;font-weight:700;font-size:16.5px;line-height:1.25;letter-spacing:-.005em}
.fw-text{margin:0 0 13px;color:var(--fw-muted)}
.fw-btn{display:flex;align-items:center;justify-content:center;gap:9px;padding:12px 14px;border-radius:${dark ? '4px' : '999px'};background:var(--fw-btn);color:var(--fw-btn-ink);font-weight:700;font-size:14.5px;text-decoration:none;transition:filter .15s,transform .15s}
.fw-btn:hover{filter:brightness(1.12);transform:translateY(-1px)}
.fw-btn svg{width:15px;height:15px}
.fw-card :focus-visible{outline:2px solid ${dark ? '#28c8ff' : '#1d1b16'};outline-offset:2px}
body:is(.building,.driving,.has-panel,.comparing) .fw-card,body:has(.lab-max) .fw-card,body:has(.asm-hud) .fw-card,body:has(.pg-hud) .fw-card,body:has(dialog[open]) .fw-card{display:none}
@media (max-width:640px){.fw-card{right:12px;left:12px;width:auto;padding:13px 13px 12px}.fw-title{font-size:15px;margin-top:10px}.fw-text{font-size:13px;margin-bottom:10px}}
@media (prefers-reduced-motion:reduce){.fw-card{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const el = document.createElement('aside'); el.className = 'fw-card'; el.setAttribute('aria-label', `Follow @${HANDLE} on X`);
  if (opt.bottom) el.style.setProperty('--fw-bottom', opt.bottom);
  el.innerHTML = `
    <button type="button" class="fw-x" aria-label="Close">×</button>
    <div class="fw-head">
      <span class="fw-ava" aria-hidden="true">${opt.avatar ? `<img src="${opt.avatar}" alt="" onerror="this.remove()">` : ''}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="10" rx="2.5"/><path d="M12 8V4.5M9 13h.01M15 13h.01M9.5 21h5M3 12v3M21 12v3"/><circle cx="12" cy="3.6" r="1.1"/></svg></span>
      <div class="fw-who"><b>@${HANDLE}</b><span>AI tools & agents, built in public</span></div>
    </div>
    <p class="fw-title">You found the Astra library. The next drop won’t find you.</p>
    <p class="fw-text">I collect the best GPT-6.3 Astra builds and prompts and update this library every morning. Follow so you don’t miss the next one.</p>
    <a class="fw-btn" href="${URL_}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-7.2 8.3L23.3 22h-6.6l-5.2-6.8L5.6 22H2.5l7.7-8.9L1.7 2h6.8l4.7 6.2L18.9 2zm-1.2 18h1.8L7.4 3.9H5.5L17.7 20z"/></svg>Follow @${HANDLE}</a>`;
  const track = (l) => { try { window.dispatchEvent(new CustomEvent('site:track', { detail: { k: 'follow', l } })); } catch {} };   // l = show | click | close
  const close = (days) => { el.classList.remove('in'); snooze(days); setTimeout(() => el.remove(), 500); };
  el.querySelector('.fw-x').addEventListener('click', () => { track('close'); close(14); });
  el.querySelector('.fw-btn').addEventListener('click', () => { track('click'); snooze(90); setTimeout(() => el.classList.remove('in'), 400); });

  const show = () => { if (!el.isConnected) document.body.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); track('show'); };
  // shown right away (a short beat so it slides in after the first paint)
  const start = () => setTimeout(show, 350);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true }); else start();
})();
