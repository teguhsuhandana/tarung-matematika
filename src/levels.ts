export interface Level {
  id: number;
  world: string;
  worldName: string;
  difficulty: string;
  label: string;
  enemyCount: number;
  isBoss: boolean;
  requiredStars: number;
}

export const LEVELS: Level[] = [
  { id: 1, world: 'addition', worldName: 'Padang Rumput (Penjumlahan)', difficulty: 'easy', label: 'Penjumlahan 1', enemyCount: 5, isBoss: false, requiredStars: 0 },
  { id: 2, world: 'addition', worldName: 'Padang Rumput (Penjumlahan)', difficulty: 'medium', label: 'Penjumlahan 2', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 3, world: 'addition', worldName: 'Padang Rumput (Penjumlahan)', difficulty: 'hard', label: 'Bos Penjumlahan', enemyCount: 5, isBoss: true, requiredStars: 1 },

  { id: 4, world: 'subtraction', worldName: 'Puncak Beku (Pengurangan)', difficulty: 'easy', label: 'Pengurangan 1', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 5, world: 'subtraction', worldName: 'Puncak Beku (Pengurangan)', difficulty: 'medium', label: 'Pengurangan 2', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 6, world: 'subtraction', worldName: 'Puncak Beku (Pengurangan)', difficulty: 'hard', label: 'Bos Pengurangan', enemyCount: 5, isBoss: true, requiredStars: 1 },

  { id: 7, world: 'multiplication', worldName: 'Hutan Ajaib (Perkalian)', difficulty: 'easy', label: 'Perkalian 1', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 8, world: 'multiplication', worldName: 'Hutan Ajaib (Perkalian)', difficulty: 'medium', label: 'Perkalian 2', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 9, world: 'multiplication', worldName: 'Hutan Ajaib (Perkalian)', difficulty: 'hard', label: 'Bos Perkalian', enemyCount: 5, isBoss: true, requiredStars: 1 },

  { id: 10, world: 'division', worldName: 'Gua Kristal (Pembagian)', difficulty: 'easy', label: 'Pembagian 1', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 11, world: 'division', worldName: 'Gua Kristal (Pembagian)', difficulty: 'medium', label: 'Pembagian 2', enemyCount: 5, isBoss: false, requiredStars: 1 },
  { id: 12, world: 'division', worldName: 'Gua Kristal (Pembagian)', difficulty: 'hard', label: 'Bos Pembagian', enemyCount: 5, isBoss: true, requiredStars: 1 },

  { id: 13, world: 'mixed', worldName: 'Kastil Naga (Ujian Campuran)', difficulty: 'easy', label: 'Campuran 1', enemyCount: 6, isBoss: false, requiredStars: 1 },
  { id: 14, world: 'mixed', worldName: 'Kastil Naga (Ujian Campuran)', difficulty: 'medium', label: 'Campuran 2', enemyCount: 6, isBoss: false, requiredStars: 2 },
  { id: 15, world: 'mixed', worldName: 'Kastil Naga (Ujian Campuran)', difficulty: 'hard', label: 'Raja Matematika', enemyCount: 7, isBoss: true, requiredStars: 2 },
];

export interface LevelProgress {
  levelId: number;
  completed: boolean;
  stars: number;
  bestScore: number;
  bestAccuracy: number;
}

export function isLevelUnlocked(
  levelId: number,
  progress: Record<number, LevelProgress>,
): boolean {
  const level = LEVELS.find((l) => l.id === levelId);
  if (!level) return false;
  if (level.id === 1) return true;

  const prevLevel = LEVELS.find((l) => l.id === levelId - 1);
  if (!prevLevel) return true;

  const prevProgress = progress[prevLevel.id];
  if (!prevProgress || !prevProgress.completed) return false;
  return prevProgress.stars >= level.requiredStars;
}
