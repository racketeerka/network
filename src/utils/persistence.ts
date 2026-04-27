export const persistence = {
  setItem: (key: string, value: string) => Promise.resolve(localStorage.setItem(key, value)),
  getItem: (key: string) => Promise.resolve(localStorage.getItem(key)),
  removeItem: (key: string) => Promise.resolve(localStorage.removeItem(key)),
  clear: () => Promise.resolve(localStorage.clear()),
};