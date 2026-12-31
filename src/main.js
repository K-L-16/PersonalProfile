const byId = id => document.getElementById(id);
const root = document.documentElement;
const theme = byId('theme');
const menu = byId('menu');
const nav = byId('nav');
const copyButton = byId('copy-email');
const feedback = byId('feedback');

function updateThemeLabel() {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  theme.title = 'Switch to ' + next + ' mode';
  theme.setAttribute('aria-label', theme.title);
}
updateThemeLabel();
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  updateThemeLabel();
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* Page-only preference. */ }
});

function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  showMenu(opening);
  if (opening) nav.querySelector('a').focus({ preventScroll: true });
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
window.matchMedia('(max-width: 780px)').addEventListener('change', () => showMenu(false));
for (const el of [menu, theme, copyButton]) el.hidden = false;
root.classList.add('enhanced');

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

// A single static contour drawing for the wide layout.
function drawContours() {
  const wave = byId('wave');
  const ns = 'http://www.w3.org/2000/svg';
  const project = (x, z) => {
    const ridge = Math.exp(-((x - 0.38) ** 2 / 0.115 + (z + 0.2) ** 2 / 0.55));
    const shoulder = Math.exp(-((x + 0.52) ** 2 / 0.19 + (z - 0.16) ** 2 / 0.58));
    const height = 148 * ridge + 72 * shoulder + 10 * Math.sin(4 * x + 3 * z);
    return [241 + 169 * x + 61 * z, 211 + 58 * z - 16 * x - height];
  };
  const points = (x, z) => project(x, z).map(v => v.toFixed(1)).join(',');
  const add = (name, attributes) => {
    const el = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
    wave.appendChild(el);
  };
  const values = n => Array.from({ length: n + 1 }, (_, i) => 2 * i / n - 1);
  for (const z of values(28)) {
    const line = values(100).map(x => points(x, z)).join(' ');
    add('polyline', {points:line, opacity:0.52 + 0.31 * z});
  }
  for (const x of values(32)) {
    const line = values(70).map(z => points(x, z)).join(' ');
    add('polyline', {points:line, opacity:0.22});
  }
  for (const [x, z] of [[-0.75, -0.5], [-0.5, 0], [0, 0.5], [0.375, -0.2143], [0.625, 0.4286], [1, 0]]) {
    const [cx, cy] = project(x, z);
    add('circle', {cx, cy, r:2.7, fill:'currentColor', stroke:'none'});
  }
}
if (window.matchMedia('(min-width:781px)').matches) drawContours();
else window.matchMedia('(min-width:781px)').addEventListener('change', drawContours, {once:true});
