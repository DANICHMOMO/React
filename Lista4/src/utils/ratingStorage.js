const STORAGE_KEY = 'minesweeper_local_rating_v1';

const DEFAULT_RATING_DATA = {
  gamesPlayed: 0,
  gamesWon: 0,
  records: [],
};

export function loadRatingData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RATING_DATA;
    const parsed = JSON.parse(raw);
    return {
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      gamesWon: Number(parsed.gamesWon) || 0,
      records: Array.isArray(parsed.records) ? parsed.records : [],
    };
  } catch {
    return DEFAULT_RATING_DATA;
  }
}

export function saveRatingData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function calculateRatingPoints(stats, multiplier) {
  const speedScore = stats.bbbvPerSec * 120;
  const efficiencyBonus = Math.max(0.5, stats.efficiency / 100);
  return Math.max(1, Math.round(speedScore * efficiencyBonus * multiplier));
}

export function calculatePlayerOverview(ratingData) {
  const bestByCategory = {
    beginner: null,
    intermediate: null,
    expert: null,
    custom: null,
  };

  for (const rec of ratingData.records) {
    const cat = bestByCategory[rec.modeKey] !== undefined ? rec.modeKey : 'custom';
    if (!bestByCategory[cat] || rec.timeMs < bestByCategory[cat].timeMs) {
      bestByCategory[cat] = rec;
    }
  }

  const bestPointsSum = Object.values(bestByCategory).reduce(
    (sum, rec) => sum + (rec ? rec.ratingPoints : 0),
    0
  );
  const experienceBonus = ratingData.gamesWon * 15;
  const totalRating = bestPointsSum + experienceBonus;

  let rankTitle = 'Novice';
  if (totalRating >= 2500) rankTitle = 'Minesweeper Grandmaster';
  else if (totalRating >= 1400) rankTitle = 'Expert';
  else if (totalRating >= 700) rankTitle = 'Advanced';
  else if (totalRating >= 250) rankTitle = 'Adept';

  return {
    totalRating,
    rankTitle,
    bestByCategory,
    winRate:
      ratingData.gamesPlayed > 0
        ? ((ratingData.gamesWon / ratingData.gamesPlayed) * 100).toFixed(1)
        : '0.0',
  };
}