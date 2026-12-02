// Node loader hook cho test: src/ui/i18n.js dùng import.meta.glob (chỉ có trên
// Vite) nên trong Node thuần phải thay bằng stub. Đăng ký bằng
// module.register('./hooks.mjs') TRƯỚC khi import module UI.
export async function resolve(specifier, context, nextResolve) {
  if (specifier === './i18n.js' && String(context.parentURL || '').includes('/src/ui/')) {
    return { url: new URL('./stubs/i18n-stub.mjs', import.meta.url).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
