import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { getSavedAccount, setSavedAccount, fetchLeaderboard, PlayerAccount } from "../utils/CloudLeaderboard";
const h = React.createElement;
export default function LeaderboardBox({ onSync }: { onSync?: (u: string) => void }) {
  const [name, setName] = useState(() => getSavedAccount());
  const [input, setInput] = useState(() => getSavedAccount());
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<PlayerAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const load = async () => { setLoading(true); setList(await fetchLeaderboard()); setLoading(false); };
  useEffect(() => { if (open) load(); }, [open]);
  const save = () => { const c = setSavedAccount(input); setName(c); setInput(c); if (c && onSync) onSync(c); if (open) load(); };
  return h(View, { style: s.card },
    h(View, { style: s.rowBetween },
      h(Text, { style: s.title }, name ? "Akun: " + name : "Buat / Masuk Akun Siswa"),
      h(TouchableOpacity, { style: s.rankBtn, onPress: () => setOpen(!open) },
        h(Text, { style: s.rankTxt }, open ? "Tutup Peringkat" : "Papan Peringkat")
      )
    ),
    h(View, { style: s.rowGap },
      h("input", { value: input, onChange: (e: any) => setInput(e.target.value), placeholder: "Ketik nama siswa...", style: { flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.35)", backgroundColor: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 14 } }),
      h(TouchableOpacity, { style: s.saveBtn, onPress: save },
        h(Text, { style: s.saveTxt }, name ? "Simpan" : "Buat Akun")
      )
    ),
    open ? h(View, { style: s.box },
      h(View, { style: s.rowBetween },
        h(Text, { style: s.sub }, "Top 10 Peringkat"),
        h(TouchableOpacity, { onPress: load }, h(Text, { style: s.ref }, "Refresh"))
      ),
      loading ? h(Text, { style: s.msg }, "Memuat data...") : list.length === 0 ? h(Text, { style: s.msg }, "Belum ada skor tersimpan.") :
      list.map((p, i) => h(View, { key: i, style: s.item },
        h(Text, { style: s.pos }, "#" + (i + 1)),
        h(Text, { style: s.uname }, p.username),
        h(Text, { style: s.pts }, "Bintang " + p.totalStars + " | " + p.highScore + " pts")
      ))
    ) : null
  );
}
const s = StyleSheet.create({
  card: { width: "100%", backgroundColor: "rgba(15,23,42,0.75)", borderRadius: 12, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  rowGap: { flexDirection: "row", gap: 8, alignItems: "center" },
  title: { color: "#fff", fontSize: 14, fontWeight: "700" },
  rankBtn: { backgroundColor: "rgba(255,217,61,0.2)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  rankTxt: { color: "#FFD93D", fontSize: 12, fontWeight: "700" },
  saveBtn: { backgroundColor: "#22C55E", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  saveTxt: { color: "#fff", fontSize: 13, fontWeight: "700" },
  box: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.15)" },
  sub: { color: "#FFD93D", fontSize: 13, fontWeight: "700" },
  ref: { color: "#93C5FD", fontSize: 12 },
  msg: { color: "#cbd5e1", fontSize: 12, fontStyle: "italic" },
  item: { flexDirection: "row", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" },
  pos: { width: 32, color: "#fff", fontWeight: "700", fontSize: 13 },
  uname: { flex: 1, color: "#fff", fontSize: 13 },
  pts: { color: "#FDE047", fontSize: 12, fontWeight: "700" }
});