import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/ui/Card';
import PodiumCard from '../../components/gamification/PodiumCard';
import PageHeader from '../../components/layout/PageHeader';
import { leaderboardAPI, unwrap, getApiError } from '../../services/api';
import { mapLeaderboardEntry } from '../../utils/apiMappers';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const periods = [
  { key: 'weekly', label: 'Weekly', api: 'weekly' },
  { key: 'monthly', label: 'Monthly', api: 'monthly' },
  { key: 'allTime', label: 'All Time', api: 'all-time' },
];

const LeaderboardPage = () => {
  const [period, setPeriod] = useState('allTime');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const globalSearch = useGlobalSearch();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const apiPeriod = periods.find((p) => p.key === period)?.api || 'all-time';
        const res = await leaderboardAPI.get(apiPeriod);
        const data = unwrap(res);
        setEntries((data.leaderboard || []).map(mapLeaderboardEntry));
      } catch (err) {
        console.error(getApiError(err));
        setEntries([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [period]);

  const topThree = entries.filter((e) =>
    matchesSearch(globalSearch, e.name, e.level)
  ).slice(0, 3);
  const filteredEntries = entries.filter((e) =>
    matchesSearch(globalSearch, e.name, e.level)
  );
  const podiumOrder = topThree.length >= 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;

  return (
    <div className="space-y-8">
      <PageHeader title="Leaderboard" subtitle="Top-performing students ranked by points" />

      <div className="flex flex-wrap gap-2">
        {periods.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`rounded-2xl px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
              period === p.key
                ? 'gradient-primary text-white shadow-xl shadow-primary/20'
                : 'border border-white/10 text-text-muted hover:border-primary/30 hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="glass-card py-16 text-center text-text-muted">Loading rankings...</div>
      ) : filteredEntries.length === 0 ? (
        <div className="glass-card py-16 text-center text-text-muted">{globalSearch ? 'No students match your search.' : 'No rankings yet. Complete chores to appear here!'}</div>
      ) : (
        <>
          {topThree.length > 0 && (
            <Card className="!bg-gradient-to-b from-white/[0.06] to-transparent">
              <div className="flex items-end justify-center gap-4 pt-8 pb-4">
                {podiumOrder.map((student, i) => (
                  <PodiumCard key={student.id} student={student} rank={student.rank} delay={i * 0.15} />
                ))}
              </div>
            </Card>
          )}

          <Card>
            <h2 className="mb-5 text-lg font-semibold text-white">Full Rankings</h2>
            <div className="space-y-2">
              {filteredEntries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className={`flex items-center gap-4 rounded-2xl p-4 transition-all ${
                    entry.rank <= 3 ? 'border border-primary/20 bg-primary/5' : 'border border-white/10'
                  }`}
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                    entry.rank === 1 ? 'bg-amber-500/20 text-amber-400' :
                    entry.rank === 2 ? 'bg-white/10 text-text-secondary' :
                    entry.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                    'bg-white/5 text-text-muted'
                  }`}>
                    #{entry.rank}
                  </span>
                  <img src={entry.avatar} alt={entry.name} className="h-11 w-11 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="font-semibold text-white">{entry.name}</p>
                    <p className="text-xs text-text-muted">{entry.level}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary">{entry.points}</p>
                    <p className="text-xs text-text-muted">points</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default LeaderboardPage;
