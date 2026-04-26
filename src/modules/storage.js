const STORAGE_KEY = 'calisthenie.performances.v1';

export const performanceRepository = {
  async list() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  async create(performance) {
    const current = await this.list();
    const next = [performance, ...current];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return performance;
  },
};

// Future Supabase adapter shape:
// export const performanceRepository = {
//   async list() {
//     return supabase.from('performances').select('*').order('date', { ascending: false });
//   },
//   async create(performance) {
//     return supabase.from('performances').insert(performance).select().single();
//   },
// };
