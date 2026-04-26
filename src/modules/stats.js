import { exercises } from './exercises.js';

export function getPersonalRecords(performances) {
  return exercises
    .map((exercise) => {
      const items = performances.filter((item) => item.exerciseId === exercise.id);
      if (items.length === 0) return null;
      return items.reduce((best, item) => (item.value > best.value ? item : best), items[0]);
    })
    .filter(Boolean);
}

export function getProgression(performances, exerciseId) {
  return performances
    .filter((item) => item.exerciseId === exerciseId)
    .sort((a, b) => `${a.date}-${a.createdAt}`.localeCompare(`${b.date}-${b.createdAt}`));
}

export function getRecentSessions(performances) {
  const byDate = performances.reduce((groups, item) => {
    const exercise = exercises.find((current) => current.id === item.exerciseId);
    const sessionItem = { ...item, exerciseName: exercise?.name ?? item.exerciseId };
    groups[item.date] = [...(groups[item.date] ?? []), sessionItem];
    return groups;
  }, {});

  return Object.entries(byDate)
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));
}
