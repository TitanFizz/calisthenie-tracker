import { useEffect, useState } from 'react';
import { performanceRepository } from './storage.js';

export function usePerformances() {
  const [performances, setPerformances] = useState([]);

  useEffect(() => {
    performanceRepository.list().then(setPerformances);
  }, []);

  async function addPerformance(input) {
    const performance = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...input,
    };

    await performanceRepository.create(performance);
    setPerformances((current) => [performance, ...current]);
  }

  return { performances, addPerformance };
}
