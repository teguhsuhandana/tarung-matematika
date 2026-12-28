import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Level, LevelProgress, LEVELS, isLevelUnlocked } from '../levels';
import { Translations } from '../i18n';
import {
  getTodayKey,
  getDailyHistory,
  getDailyHistoryKey,
  getDailyStreak,
} from '../utils/DailyChallenge';
import {
  getSavedAccount,
  setSavedAccount,
  fetchLeaderboard,
  PlayerAccount,
} from '../utils/CloudLeaderboard';

interface LevelSelectProps {
  practiceMode?: boolean;
  progress: Record<number, LevelProgress>;
  onSelectLevel: (level: Level) => void;
  onFreePlay: () => void;
  onDailyChallenge: () => void;
  onAccountLogin?: (username: string) => Promise<void>;
  t?: Translations;
}

const WORLD_COLORS: Record<string, string> = {
  addition: 'rgba(255, 201, 20, 0.85)',
  subtraction: 'rgba(79, 195, 247, 0.85)',
  multiplication: 'rgba(156, 100, 220, 0.85)',
  division: 'rgba(77, 182, 172, 0.85)',
  mixed: 'rgba(239, 83, 80, 0.88)',
};

const WORLD_HEADER_COLORS: Record<string, string> = {
  addition: '#FFD93D',
  subtraction: '#4FC3F7',
  multiplication: '#CE93D8',
  division: '#4DB6AC',
  mixed: '#FF8A80',
};

function getWorlds(): { worldName: string; world: string; levels: Level[] }[] {
  const worldMap = new Map<
    string,
    { worldName: string; world: string; levels: Level[] }
  >();
  for (const level of LEVELS) {
    if (!worldMap.has(level.world)) {
      worldMap.set(level.world, {
        worldName: level.worldName,
        world: level.world,
        levels: [],
      });
    }
    worldMap.get(level.world)!.levels.push(level);
  }
  return Array.from(worldMap.values());
}

function StarDisplay({ count }: { count: number }) {
  return (
    <View style={styles.starsRow}>
      {[0, 1, 2].map((i) => (
        <Text
          key={i}
          style={[
            styles.starIcon,
            i < count ? styles.starFull : styles.starEmpty,
          ]}
        >
          {i < count ? '\u2605' : '\u2606'}
        </Text>
      ))}
    </View>
  );
}

function DailyChallengeCard({
  onPlay,
  practiceMode,
  t,
}: {
  onPlay: () => void;
  practiceMode: boolean;
  t?: Translations;
}) {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      setToday(now);
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const onStorage = ({ key }: StorageEvent) => {
      if (key === null || key === getDailyHistoryKey(practiceMode)) refresh();
    };
    refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [practiceMode]);

  const history = getDailyHistory(practiceMode);
  const todayResult = history[getTodayKey(today)];
  const streak = getDailyStreak(practiceMode, today);
  const completedToday = todayResult?.completed ?? false;

  const dateStr = today.toLocaleDateString('id-ID', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View style={styles.dailyCard}>
      <Text style={styles.dailyTitle}>
        {t ? t.dailyChallenge : 'Tantangan Harian'}
      </Text>
      <Text style={styles.dailyDate}>{dateStr}</Text>
      {streak > 0 && (
        <Text style={styles.dailyStreak}>
          {'\uD83D\uDD25'} {streak} {t ? t.dayStreak : 'hari beruntun'}
        </Text>
      )}
      {completedToday ? (
        <View style={styles.dailyCompleted}>
          <Text style={styles.dailyCompletedText}>
            {t ? t.completed : 'Selesai'} {'\u2713'}
          </Text>
          <Text style={styles.dailyScore}>
            Skor: {todayResult.score} | Akurasi: {todayResult.accuracy}%
          </Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.dailyPlayButton}
          onPress={onPlay}
          accessibilityLabel="Mainkan Tantangan Harian"
          accessibilityRole="button"
          testID="daily-challenge-button"
        >
          <Text style={styles.dailyPlayText}>Mainkan Tantangan Hari Ini</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function LevelSelect({
  practiceMode = false,
  progress,
  onSelectLevel,
  onFreePlay,
  onDailyChallenge,
  onAccountLogin,
  t,
}: LevelSelectProps) {
  const worlds = getWorlds();
  const [accountName, setAccountName] = useState(() => getSavedAccount());
  const [inputName, setInputName] = useState(() => getSavedAccount());
  const [showRank, setShowRank] = useState(false);
  const [leaders, setLeaders] = useState<PlayerAccount[]>([]);
  const [loadingRank, setLoadingRank] = useState(false);

  const loadRankings = async () => {
    setLoadingRank(true);
    const data = await fetchLeaderboard();
    setLeaders(data);
    setLoadingRank(false);
  };

  useEffect(() => {
    if (showRank) loadRankings();
  }, [showRank]);

  const handleSaveAccount = async () => {
    const clean = setSavedAccount(inputName);
    setAccountName(clean);
    setInputName(clean);
    if (clean && onAccountLogin) {
      await onAccountLogin(clean);
    }
    if (showRank) loadRankings();
  };

  return (
    <View style={styles.container}>
      <View style={styles.accountCard}>
        <View style={styles.accountHeaderRow}>
          <Text style={styles.accountTitle}>
            {accountName
              ? '\uD83D\uDC64 Akun Aktif: ' + accountName
              : '\uD83D\uDC64 Buat / Masuk Akun Siswa'}
          </Text>
          <TouchableOpacity
            style={styles.rankToggleBtn}
            onPress={() => setShowRank(!showRank)}
          >
            <Text style={styles.rankToggleText}>
              {showRank ? 'Tutup Peringkat' : '\uD83C\uDFC6 Peringkat'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.accountInputRow}>
          <input
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            placeholder="Ketik nama / username kamu..."
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.4)',
              backgroundColor: 'rgba(255,255,255,0.15)',
              color: '#fff',
              fontSize: 14,
            }}
          />
          <TouchableOpacity
            style={styles.accountSaveBtn}
            onPress={handleSaveAccount}
          >
            <Text style={styles.accountSaveText}>
              {accountName ? 'Ganti / Sinkron' : 'Buat Akun'}
            </Text>
          </TouchableOpacity>
        </View>

        {showRank && (
          <View style={styles.leaderboardBox}>
            <View style={styles.lbHeaderRow}>
              <Text style={styles.lbTitle}>
                {'\uD83C\uDFC6'} Papan Peringkat Top 10
              </Text>
              <TouchableOpacity onPress={loadRankings}>
                <Text style={styles.lbRefresh}>Refresh</Text>
              </TouchableOpacity>
            </View>
            {loadingRank ? (
              <Text style={styles.lbEmpty}>Memuat data peringkat...</Text>
            ) : leaders.length === 0 ? (
              <Text style={styles.lbEmpty}>
                Belum ada data. Buat akun & mainkan level untuk masuk peringkat!
              </Text>
            ) : (
              leaders.map((item, idx) => (
                <View key={idx} style={styles.lbRow}>
                  <Text style={styles.lbRank}>
                    {idx === 0
                      ? '\uD83E\uDD47'
                      : idx === 1
                        ? '\uD83E\uDD48'
                        : idx === 2
                          ? '\uD83E\uDD49'
                          : '#' + (idx + 1)}
                  </Text>
                  <Text style={styles.lbName}>{item.username}</Text>
                  <Text style={styles.lbStats}>
                    {'\u2605'} {item.totalStars} | {item.highScore} pts
                  </Text>
                </View>
              ))
            )}
          </View>
        )}
      </View>

      <Text style={styles.title}>{t ? t.selectLevel : 'Pilih Level'}</Text>

      <DailyChallengeCard
        onPlay={onDailyChallenge}
        practiceMode={practiceMode}
        t={t}
      />

      {worlds.map((w) => (
        <View key={w.world} style={styles.worldSection}>
          <Text
            style={[
              styles.worldHeader,
              { color: WORLD_HEADER_COLORS[w.world] || '#fff' },
            ]}
          >
            {w.worldName}
          </Text>
          <View style={styles.levelRow}>
            {w.levels.map((level) => {
              const unlocked = isLevelUnlocked(level.id, progress);
              const prog = progress[level.id];
              const completed = prog?.completed ?? false;
              const stars = prog?.stars ?? 0;

              return (
                <TouchableOpacity
                  key={level.id}
                  style={[
                    styles.levelButton,
                    unlocked
                      ? {
                          backgroundColor:
                            WORLD_COLORS[level.world] ||
                            'rgba(255,255,255,0.2)',
                        }
                      : styles.levelLocked,
                  ]}
onPress={() => unlocked && onSelectLevel(level)}
disabled={!unlocked}
accessibilityLabel={
unlocked
? 'Level ' + level.id + ': ' + level.name
: 'Level ' + level.id + ' terkunci'
}
accessibilityRole="button"
>
{unlocked ? (
{completed ? (

) : (
)}

) : (
)}

);
})}


))}
<TouchableOpacity
style={styles.freePlayButton}
onPress={onFreePlay}
accessibilityLabel={t ? t.freePlay : 'Main Bebas'}
accessibilityRole="button"
>
);
}
const styles = StyleSheet.create({
container: {
width: '100%',
maxWidth: 680,
alignItems: 'center',
paddingHorizontal: 16,
paddingBottom: 32,
},
accountCard: {
width: '100%',
backgroundColor: 'rgba(15, 23, 42, 0.72)',
borderRadius: 14,
padding: 14,
marginBottom: 16,
borderWidth: 1,
borderColor: 'rgba(255, 255, 255, 0.2)',
},
accountHeaderRow: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
marginBottom: 10,
},
accountTitle: {
color: '#fff',
fontSize: 15,
fontWeight: '700',
},
rankToggleBtn: {
backgroundColor: 'rgba(255, 217, 61, 0.2)',
paddingHorizontal: 10,
paddingVertical: 5,
borderRadius: 8,
borderWidth: 1,
borderColor: 'rgba(255, 217, 61, 0.5)',
},
rankToggleText: {
color: '#FFD93D',
fontSize: 13,
fontWeight: '700',
},
accountInputRow: {
flexDirection: 'row',
gap: 8,
alignItems: 'center',
},
accountSaveBtn: {
backgroundColor: '#22C55E',
paddingHorizontal: 14,
paddingVertical: 9,
borderRadius: 8,
},
accountSaveText: {
color: '#fff',
fontSize: 13,
fontWeight: '700',
},
leaderboardBox: {
marginTop: 12,
paddingTop: 10,
borderTopWidth: 1,
borderTopColor: 'rgba(255, 255, 255, 0.15)',
},
lbHeaderRow: {
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
marginBottom: 8,
},
lbTitle: {
color: '#FFD93D',
fontSize: 14,
fontWeight: '700',
},
lbRefresh: {
color: '#93C5FD',
fontSize: 12,
fontWeight: '600',
},
lbEmpty: {
color: 'rgba(255, 255, 255, 0.7)',
fontSize: 13,
fontStyle: 'italic',
},
lbRow: {
flexDirection: 'row',
alignItems: 'center',
paddingVertical: 5,
borderBottomWidth: 1,
borderBottomColor: 'rgba(255, 255, 255, 0.08)',
},
lbRank: {
width: 34,
color: '#fff',
fontSize: 14,
fontWeight: '700',
},
lbName: {
flex: 1,
color: '#fff',
fontSize: 14,
fontWeight: '600',
},
lbStats: {
color: '#FDE047',
fontSize: 13,
fontWeight: '700',
},
title: {
fontSize: 26,
fontWeight: '800',
color: '#fff',
marginBottom: 14,
textShadowColor: 'rgba(0,0,0,0.4)',
textShadowOffset: { width: 0, height: 2 },
textShadowRadius: 4,
},
dailyCard: {
width: '100%',
backgroundColor: 'rgba(255, 255, 255, 0.14)',
borderRadius: 14,
padding: 16,
alignItems: 'center',
marginBottom: 20,
borderWidth: 1,
borderColor: 'rgba(255, 217, 61, 0.45)',
},
dailyTitle: {
fontSize: 18,
fontWeight: '800',
color: '#FFD93D',
},
dailyDate: {
fontSize: 13,
color: 'rgba(255, 255, 255, 0.85)',
marginTop: 2,
},
dailyStreak: {
fontSize: 14,
fontWeight: '700',
color: '#FF9F43',
marginTop: 6,
},
dailyCompleted: {
marginTop: 10,
alignItems: 'center',
},
dailyCompletedText: {
fontSize: 15,
fontWeight: '700',
color: '#4ADE80',
},
dailyScore: {
fontSize: 13,
color: '#fff',
marginTop: 2,
},
dailyPlayButton: {
marginTop: 12,
backgroundColor: '#F59E0B',
paddingHorizontal: 20,
paddingVertical: 10,
borderRadius: 10,
},
dailyPlayText: {
color: '#fff',
fontWeight: '800',
fontSize: 14,
},
worldSection: {
width: '100%',
marginBottom: 18,
},
worldHeader: {
fontSize: 18,
fontWeight: '800',
marginBottom: 10,
},
levelRow: {
flexDirection: 'row',
flexWrap: 'wrap',
gap: 10,
},
levelButton: {
width: '30%',
minWidth: 92,
borderRadius: 12,
paddingVertical: 12,
paddingHorizontal: 8,
alignItems: 'center',
justifyContent: 'center',
borderWidth: 1,
borderColor: 'rgba(255, 255, 255, 0.35)',
},
levelContent: {
alignItems: 'center',
justifyContent: 'center',
},
levelLocked: {
backgroundColor: 'rgba(15, 23, 42, 0.55)',
borderColor: 'rgba(255, 255, 255, 0.15)',
},
levelNumber: {
fontSize: 20,
fontWeight: '900',
color: '#fff',
},
levelNumberLocked: {
fontSize: 15,
fontWeight: '700',
color: 'rgba(255, 255, 255, 0.45)',
marginTop: 2,
},
levelName: {
fontSize: 12,
fontWeight: '600',
color: '#fff',
marginTop: 2,
marginBottom: 4,
},
starsRow: {
flexDirection: 'row',
gap: 2,
},
starIcon: {
fontSize: 14,
},
starFull: {
color: '#FFF59D',
},
starEmpty: {
color: 'rgba(255, 255, 255, 0.4)',
},
levelUnplayed: {
fontSize: 13,
color: 'rgba(255, 255, 255, 0.6)',
},
lockIcon: {
fontSize: 18,
},
freePlayButton: {
marginTop: 8,
backgroundColor: 'rgba(59, 130, 246, 0.85)',
paddingHorizontal: 28,
paddingVertical: 14,
borderRadius: 12,
borderWidth: 1,
borderColor: 'rgba(255, 255, 255, 0.4)',
},
freePlayText: {
color: '#fff',
fontSize: 16,
fontWeight: '800',
},
});
