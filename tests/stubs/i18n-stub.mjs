// Stub tối thiểu của src/ui/i18n.js cho test Node (bản thật dùng import.meta.glob
// của Vite). Chỉ cần tr() cho chuỗi import apiProviders -> modelEnergy.
export function tr(vi, _en) {
  return vi;
}
export function getWebLang() {
  return 'vi';
}
export function getDeptShortLabel(idx) {
  return `Dept ${idx}`;
}
export function getDeptFullLabel(idx) {
  return `Department ${idx}`;
}
