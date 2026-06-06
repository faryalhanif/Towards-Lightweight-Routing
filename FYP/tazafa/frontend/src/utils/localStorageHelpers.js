export function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
export function load(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch (e) {
    return fallback;
  }
}
