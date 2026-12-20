export const themeKey = "midtion.theme.v1";
// Constant, first-party bootstrap. Resolve before paint, even if storage is blocked.
export const themeInit = `(()=>{let v;try{v=localStorage.getItem('${themeKey}')}catch{}const r=document.documentElement;r.dataset.theme=v==='dark'||v==='light'?v:typeof matchMedia==='function'&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';r.dataset.js='on'})()`;
