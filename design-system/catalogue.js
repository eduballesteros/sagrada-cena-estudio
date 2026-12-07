/* Interacciones de documentación; no ejecutan acciones del panel ni publican contenido. */
const palette = [
  ['Papel / Crema', 'color-paper'], ['Blanco', 'color-white'], ['Arena', 'color-wash'],
  ['Burdeos banda', 'color-burgundy-band'], ['Burdeos profundo', 'color-burgundy-deep'],
  ['Burdeos nocturno', 'color-burgundy-darker'], ['Penumbra', 'color-chapel'], ['Burdeos vino', 'color-burgundy'],
  ['Oro ornamental', 'color-gold'], ['Oro claro', 'color-gold-light'], ['Oro texto', 'color-gold-text'],
  ['Tinta', 'color-ink'], ['Piedra', 'color-muted'], ['Divisor claro', 'color-line'],
  ['Divisor reforzado', 'color-line-strong'], ['Divisor oscuro', 'color-line-on-dark'],
  ['Oscuro auxiliar', 'color-dark-2'], ['Lectura sobre oscuro', 'color-on-dark'], ['Nota sobre oscuro', 'color-on-dark-muted'],
];
const tokens = getComputedStyle(document.documentElement);
const hex = (name) => tokens.getPropertyValue(`--${name}`).trim().toUpperCase();
const status = document.getElementById('copy-status');

async function copyHex(value) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Portapapeles no disponible');
    await navigator.clipboard.writeText(value);
    status.textContent = `Copiado: ${value}`;
  } catch {
    status.textContent = `El navegador no permite copiar aquí. Selecciona el código ${value} y cópialo manualmente.`;
  }
}

const swatches = document.getElementById('palette');
for (const [label, token] of palette) {
  const value = hex(token);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swatch';
  button.setAttribute('aria-label', `Copiar ${label}: ${value}`);
  const sample = document.createElement('span');
  sample.className = 'swatch-colour';
  sample.style.backgroundColor = `var(--${token})`;
  sample.setAttribute('aria-hidden', 'true');
  const name = document.createElement('strong');
  name.textContent = label;
  const code = document.createElement('code');
  code.textContent = value;
  const source = document.createElement('small');
  source.textContent = `--${token}`;
  button.append(sample, name, code, source);
  button.addEventListener('click', () => copyHex(value));
  swatches.append(button);
}

function luminance(value) {
  const channels = value.slice(1).match(/.{2}/g).map((part) => parseInt(part, 16) / 255)
    .map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}

const foreground = document.getElementById('foreground');
const background = document.getElementById('background');
for (const [label, token] of palette) {
  for (const select of [foreground, background]) {
    const option = document.createElement('option');
    option.value = token;
    option.textContent = `${label} · ${hex(token)}`;
    select.append(option);
  }
}
const isDark = document.body.dataset.mode === 'dark';
foreground.value = isDark ? 'color-gold-light' : 'color-burgundy';
background.value = isDark ? 'color-burgundy-band' : 'color-paper';
function updateContrast() {
  const fg = hex(foreground.value);
  const bg = hex(background.value);
  const x = luminance(fg);
  const y = luminance(bg);
  const ratio = (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
  const sample = document.getElementById('contrast-sample');
  sample.style.color = fg;
  sample.style.backgroundColor = bg;
  const result = ratio >= 4.5 ? 'Alcanza 4,5:1 para texto normal.' : ratio >= 3 ? 'Solo alcanza 3:1 para texto grande.' : 'No alcanza 3:1 para texto.';
  document.getElementById('contrast-result').textContent = `${ratio.toFixed(2).replace('.', ',')}:1 · ${result}`;
}
foreground.addEventListener('change', updateContrast);
background.addEventListener('change', updateContrast);
updateContrast();

document.getElementById('state').addEventListener('change', (event) => {
  const sample = document.getElementById('primary-sample');
  const mode = event.target.value;
  sample.disabled = mode === 'disabled';
  sample.classList.toggle('is-hover', mode === 'hover');
  sample.classList.toggle('is-focus', mode === 'focus');
  document.getElementById('state-description').textContent = mode === 'focus'
    ? 'Representación del anillo de foco; usa Tab para comprobar el foco real.'
    : mode === 'disabled' ? 'Botón nativo desactivado: superficie y texto secundarios con contraste, cursor de acción no disponible.'
      : mode === 'hover' ? 'Representación del fondo de hover; también puedes pasar el ratón.' : 'Estado de reposo. No hay un :active propio en el CSS auditado.';
});
document.getElementById('primary-sample').addEventListener('click', () => {
  document.getElementById('state-description').textContent = 'Acción de demostración. No se ha enviado ninguna solicitud.';
});
document.getElementById('surface').addEventListener('change', (event) => {
  document.getElementById('surface-sample').className = `surface surface-${event.target.value}`;
});
document.getElementById('social-format').addEventListener('change', (event) => {
  document.getElementById('social-art').dataset.format = event.target.value;
  document.getElementById('safe-description').textContent = event.target.value === 'story'
    ? '1080 × 1920px · laterales 80px · superior 250px · inferior 340px.'
    : '1080 × 1350px · laterales 80px · superior e inferior 72px.';
});
document.getElementById('guides').addEventListener('click', (event) => {
  const pressed = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  event.currentTarget.setAttribute('aria-pressed', String(pressed));
  event.currentTarget.textContent = pressed ? 'Ocultar zona segura' : 'Mostrar zona segura';
  document.getElementById('social-art').dataset.guides = pressed ? 'on' : 'off';
});
function updateViewport() {
  const width = document.documentElement.clientWidth;
  document.getElementById('viewport').textContent = `${width}px · ${width >= 960 ? 'navegación de escritorio desde 960px' : 'navegación móvil hasta 959,98px'}`;
}
window.addEventListener('resize', updateViewport);
updateViewport();
