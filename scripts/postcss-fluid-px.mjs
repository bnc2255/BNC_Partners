// Turns the site's px sizes into rem at build time, so the whole layout follows
// the one fluid base size set on <html> in src/index.css ("Screen fit").
// Hairlines (2px and under) stay in px, and small text never drops below 12px
// (or its own size, if that is already smaller).
const PX = /(?<![\w.#-])(-?(?:\d+\.?\d*|\.\d+))px\b/g;
const URL_PART = /(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/;

const rem = (n) => `${+(n / 16).toFixed(5)}rem`;
const convert = (value) => value
  .split(URL_PART)
  .map((part, i) => (i % 2 ? part : part.replace(PX, (all, n) => (Math.abs(n) <= 2 ? all : rem(n)))))
  .join('');

export default function fluidPx() {
  return {
    postcssPlugin: 'fluid-px',
    Declaration(decl) {
      if (!decl.value.includes('px')) return;
      const parent = decl.parent;
      // @property initial values must be absolute; html's font-size is the base itself
      if (parent?.type === 'atrule' && parent.name === 'property') return;
      if (decl.prop === 'font-size' && parent?.selector === 'html') return;
      if (decl.prop === 'font-size') {
        const single = /^(\d*\.?\d+)px$/.exec(decl.value.trim());
        if (single) {
          const n = Number(single[1]);
          decl.value = `max(${Math.min(n, 12)}px, ${rem(n)})`;
          return;
        }
        if (/^max\([\d.]+px, ?[\d.]+rem\)$/.test(decl.value.trim())) return; // already done
      }
      if (decl.prop === '--text-xs' || decl.prop === '--text-sm') return;
      const next = convert(decl.value);
      if (next !== decl.value) decl.value = next;
    },
  };
}
