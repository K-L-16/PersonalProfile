const root = document.documentElement;
const theme = document.getElementById('theme');
const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const copyButton = document.getElementById('copy-email');
const feedback = document.getElementById('feedback');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function syncTheme() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  theme.setAttribute('aria-pressed', String(dark));
}
syncTheme();
systemDark.addEventListener('change', syncTheme);
theme.addEventListener('click', () => {
  root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Keep the page preference. */ }
});

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  showMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus({ preventScroll: true });
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) showMenu(false);
});
window.matchMedia('(max-width: 820px)').addEventListener('change', () => showMenu(false));

let clearMessage;
copyButton.addEventListener('click', async () => {
  const address = document.getElementById('masked-email').textContent.trim()
    .replace('[at]', '@').replace('[dot]', '.');
  clearTimeout(clearMessage);
  try {
    await navigator.clipboard.writeText(address);
    feedback.textContent = 'Email copied.';
  } catch {
    // Only report success if the browser confirms it. Keep the visible address masked.
    const field = document.createElement('textarea');
    field.value = address;
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    field.readOnly = true;
    document.body.appendChild(field);
    let copied = false;
    try {
      field.select();
      copied = document.execCommand('copy');
    } catch { /* Explain how to copy manually below. */ }
    finally {
      field.remove();
      copyButton.focus({ preventScroll: true });
    }
    feedback.textContent = copied ? 'Email copied.' : 'Copy manually, replacing [at] with @ and [dot] with a period.';
    if (!copied) return;
  }
  clearMessage = setTimeout(() => { feedback.textContent = ''; }, 3000);
});

document.getElementById('year').textContent = new Date().getFullYear();
for (const button of [theme, menu, copyButton]) button.hidden = false;
root.classList.add('enhanced');
