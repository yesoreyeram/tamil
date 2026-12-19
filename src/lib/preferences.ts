export function store(key: string, value: string) {
  try {
    localStorage.setItem("ilakkiyam." + key, value);
  } catch {
    /* Storage is optional. */
  }
}
export function restore(key: string) {
  try {
    return localStorage.getItem("ilakkiyam." + key) ?? "";
  } catch {
    return "";
  }
}
