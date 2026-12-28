const BASE_URL = "https://firestore.googleapis.com/v1/projects/tarung-matematika/databases/(default)/documents/leaderboard";

export interface PlayerAccount {
  username: string;
  totalStars: number;
  highScore: number;
  levelProgress: Record<string, any>;
  updatedAt: string;
}

export function getSavedAccount(): string {
  try {
    return localStorage.getItem('tm_username') || '';
  } catch {
    return '';
  }
}

export function setSavedAccount(name: string): string {
  const clean = name.trim().replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 20);
  try {
    if (clean) localStorage.setItem('tm_username', clean);
    else localStorage.removeItem('tm_username');
  } catch {}
  return clean;
}

function docKey(username: string): string {
  return username.toLowerCase().replace(/\s+/g, '_');
}

export async function loadAccountFromCloud(
  username: string,
): Promise<PlayerAccount | null> {
  if (!username) return null;
  try {
    const res = await fetch(`${BASE_URL}/${docKey(username)}`);
    if (!res.ok) return null;
    const doc = await res.json();
    const f = doc.fields || {};
    return {
      username: f.username?.stringValue || username,
      totalStars: Number(f.totalStars?.integerValue || 0),
      highScore: Number(f.highScore?.integerValue || 0),
      levelProgress: f.levelProgressJson?.stringValue
        ? JSON.parse(f.levelProgressJson.stringValue)
        : {},
      updatedAt: f.updatedAt?.stringValue || '',
    };
  } catch {
    return null;
  }
}

export async function saveAccountToCloud(
  username: string,
  levelProgress: Record<string, any>,
  highScore: number,
): Promise<void> {
  if (!username) return;
  const totalStars = Object.values(levelProgress || {}).reduce(
    (sum: number, item: any) => sum + (Number(item?.stars) || 0),
    0,
  );
  try {
    await fetch(`${BASE_URL}/${docKey(username)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          username: { stringValue: username },
          totalStars: { integerValue: String(totalStars) },
          highScore: { integerValue: String(Math.max(0, Math.floor(highScore || 0))) },
          levelProgressJson: { stringValue: JSON.stringify(levelProgress || {}) },
          updatedAt: { stringValue: new Date().toISOString() },
        },
      }),
    });
  } catch {}
}

export async function fetchLeaderboard(): Promise<PlayerAccount[]> {
  try {
    const res = await fetch(`${BASE_URL}?pageSize=50`);
    if (!res.ok) return [];
    const data = await res.json();
    const docs = data.documents || [];
    const list: PlayerAccount[] = docs.map((d: any) => {
      const f = d.fields || {};
      return {
        username: f.username?.stringValue || 'Pemain',
        totalStars: Number(f.totalStars?.integerValue || 0),
        highScore: Number(f.highScore?.integerValue || 0),
        levelProgress: {},
        updatedAt: f.updatedAt?.stringValue || '',
      };
    });
    return list
      .sort((a, b) => b.totalStars - a.totalStars || b.highScore - a.highScore)
      .slice(0, 10);
  } catch {
    return [];
  }
}
