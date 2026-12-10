import { useState } from 'react';
import { calculatePlayerOverview } from '../utils/ratingStorage';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'expert', label: 'Expert' },
  { id: 'custom', label: 'Custom' },
];

export default function StatsAndRatingPanel({
  stats,
  gameStatus,
  ratingData,
  lastEarnedPoints,
  isNewRecord,
  onResetRating,
}) {
  const [filterMode, setFilterMode] = useState('all');
  const [sortBy, setSortBy] = useState('time');
  const [confirmClear, setConfirmClear] = useState(false);

  const overview = calculatePlayerOverview(ratingData);

  const filteredRecords = ratingData.records
    .filter((rec) => (filterMode === 'all' ? true : rec.modeKey === filterMode))
    .sort((a, b) => {
      if (sortBy === 'bbbvPerSec') return b.bbbvPerSec - a.bbbvPerSec;
      if (sortBy === 'efficiency') return b.efficiency - a.efficiency;
      if (sortBy === 'points') return b.ratingPoints - a.ratingPoints;
      return a.timeMs - b.timeMs;
    })
    .slice(0, 10);

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    onResetRating();
    setConfirmClear(false);
  };

  return (
    <div className="mt-2 flex flex-col gap-2">
      <section className="bg-[#c0c0c0] p-2.5 border-[3px] border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#808080] pb-1">
          <span className="text-xs font-bold uppercase tracking-wide text-black">
            Game Statistics
          </span>
          {gameStatus === 'won' && lastEarnedPoints !== null && (
            <span className="bg-[#000080] px-2 py-0.5 text-xs font-bold text-white">
              +{lastEarnedPoints} rating pts {isNewRecord ? '• NEW RECORD!' : ''}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <div className="bg-[#d4d4d4] p-2 border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
            <div className="text-[11px] font-semibold text-[#333333]">Time (s)</div>
            <div className="font-mono text-sm font-black text-black">
              {stats.formattedTime} s
            </div>
          </div>

          <div className="bg-[#d4d4d4] p-2 border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
            <div className="text-[11px] font-semibold text-[#333333]">3BV</div>
            <div className="font-mono text-sm font-black text-black">
              {stats.solved3BV} / {stats.total3BV}
            </div>
          </div>

          <div className="bg-[#d4d4d4] p-2 border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
            <div className="text-[11px] font-semibold text-[#333333]">3BV/s</div>
            <div className="font-mono text-sm font-black text-[#000080]">
              {stats.formattedBbbvPerSec}
            </div>
          </div>

          <div className="bg-[#d4d4d4] p-2 border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
            <div className="text-[11px] font-semibold text-[#333333]">Efficiency</div>
            <div className="font-mono text-sm font-black text-[#006400]">
              {stats.formattedEfficiency}%
            </div>
          </div>

          <div className="col-span-2 bg-[#d4d4d4] p-2 border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white sm:col-span-1">
            <div className="text-[11px] font-semibold text-[#333333]">
              Clicks ({stats.totalClicks})
            </div>
            <div className="font-mono text-xs font-bold text-black">
              <span className="text-[#006400]" title="Active clicks">
                Act: {stats.activeClicks}
              </span>{' '}
              |{' '}
              <span className="text-[#b00000]" title="Wasted clicks">
                Wst: {stats.wastedClicks}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#c0c0c0] p-2.5 border-[3px] border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#808080] pb-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-black">
              Local Rating
            </span>
            <span className="bg-black px-2 py-0.5 font-mono text-xs font-bold text-[#ff0000]">
              {overview.totalRating} PTS
            </span>
            <span className="bg-[#d4d4d4] px-2 py-0.5 text-xs font-bold text-[#000080] border border-[#808080]">
              Rank: {overview.rankTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-black">
            <span>
              Wins: <strong>{ratingData.gamesWon}</strong>/{ratingData.gamesPlayed} ({overview.winRate}%)
            </span>
            {ratingData.records.length > 0 && (
              <button
                type="button"
                onClick={handleClearClick}
                onBlur={() => setConfirmClear(false)}
                className="cursor-pointer bg-[#c0c0c0] px-2 py-0.5 text-[11px] font-semibold text-[#8b0000] border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] active:border-t-[#808080] active:border-l-[#808080] active:border-r-white active:border-b-white"
              >
                {confirmClear ? 'Confirm reset' : 'Reset'}
              </button>
            )}
          </div>
        </div>

        <div className="mb-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
          {[
            { key: 'beginner', title: 'Best: Beginner' },
            { key: 'intermediate', title: 'Best: Intermediate' },
            { key: 'expert', title: 'Best: Expert' },
          ].map((item) => {
            const best = overview.bestByCategory[item.key];
            return (
              <div
                key={item.key}
                className="bg-[#d4d4d4] px-2.5 py-1.5 text-xs border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
              >
                <div className="font-bold text-[#222222]">{item.title}</div>
                {best ? (
                  <div className="mt-0.5 font-mono text-[11px] text-black">
                    <strong>{(best.timeMs / 1000).toFixed(3)}s</strong> • {best.bbbvPerSec.toFixed(3)} 3BV/s • Eff {best.efficiency.toFixed(1)}%
                  </div>
                ) : (
                  <div className="mt-0.5 text-[11px] text-[#555555]">No completed game yet</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {FILTER_TABS.map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`cursor-pointer px-2 py-0.5 text-xs font-semibold ${
                    active
                      ? 'bg-[#a8a8a8] text-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white'
                      : 'bg-[#c0c0c0] text-black border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label className="flex items-center gap-1.5 text-xs text-black">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white px-1.5 py-0.5 text-xs text-black border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white"
            >
              <option value="time">Time (fastest)</option>
              <option value="bbbvPerSec">3BV/s (highest)</option>
              <option value="efficiency">Efficiency (%)</option>
              <option value="points">Rating points</option>
            </select>
          </label>
        </div>

        <div className="max-h-48 overflow-auto bg-white border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-[#c0c0c0] text-black">
              <tr>
                <th className="border-b border-r border-[#808080] px-2 py-1">#</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">Mode</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">Time</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">3BV</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">3BV/s</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">Eff</th>
                <th className="border-b border-r border-[#808080] px-2 py-1">Clicks (Act/Wst)</th>
                <th className="border-b border-[#808080] px-2 py-1">Pts</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-2 py-3 text-center text-[#555555]">
                    Win a game to record your score in the local leaderboard.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec, index) => (
                  <tr
                    key={rec.id}
                    className={index % 2 === 0 ? 'bg-white' : 'bg-[#f2f2f2]'}
                  >
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-bold">
                      {index + 1}
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1">
                      {rec.modeLabel}
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-mono font-bold">
                      {(rec.timeMs / 1000).toFixed(3)}s
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-mono">
                      {rec.bbbv}
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-mono font-semibold text-[#000080]">
                      {rec.bbbvPerSec.toFixed(3)}
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-mono font-semibold text-[#006400]">
                      {rec.efficiency.toFixed(1)}%
                    </td>
                    <td className="border-b border-r border-[#dcdcdc] px-2 py-1 font-mono">
                      {rec.activeClicks}/{rec.wastedClicks}
                    </td>
                    <td className="border-b border-[#dcdcdc] px-2 py-1 font-mono font-bold">
                      +{rec.ratingPoints}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}