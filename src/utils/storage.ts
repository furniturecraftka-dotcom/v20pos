export const storage = {
  get: async (key: string) => {
    try {
      const v = localStorage.getItem('hbs_pos_' + key);
      return v ? { value: v } : null;
    } catch (e) {
      return null;
    }
  },
  set: async (key: string, value: string) => {
    try {
      localStorage.setItem('hbs_pos_' + key, value);
      return { key, value };
    } catch (e) {
      return null;
    }
  },
  delete: async (key: string) => {
    try {
      localStorage.removeItem('hbs_pos_' + key);
      return { key, deleted: true };
    } catch (e) {
      return null;
    }
  },
  list: async (prefix?: string) => {
    try {
      const keys = Object.keys(localStorage)
        .filter(k => k.startsWith('hbs_pos_' + (prefix || '')))
        .map(k => k.replace('hbs_pos_', ''));
      return { keys };
    } catch (e) {
      return { keys: [] };
    }
  }
};
