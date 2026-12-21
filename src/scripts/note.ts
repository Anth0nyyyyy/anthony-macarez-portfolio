const S = 'hRIi1hUWhEXeYQwkc0MC1g==';
const I = 'fwut89rUo1NowL6R';
const C = '0FVPHEfoxC59HcLSDBQF2c8muPJSBwj1dab2Do8yi3iRMtW2WYyHiCdacGvCMlQNxM8M7hQ4SaqVWOzZPyx+AnLiLbZg';

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function open(code: string) {
  const { subtle } = crypto;
  const base = await subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt: bytes(S), iterations: 600000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  return new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: bytes(I) }, key, bytes(C)));
}

function show(text: string) {
  const el = document.createElement('p');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.style.animationDuration = '9s';
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 9000);
}

export function initNote() {
  if (!crypto?.subtle) return;
  let buf = '';
  window.addEventListener('keydown', (e) => {
    if (e.key.length !== 1) return;
    buf = /\d/.test(e.key) ? (buf + e.key).slice(-6) : '';
    if (buf.length === 6) open(buf).then(show, () => {});
  });
}
