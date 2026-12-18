// Tes Kraepelin singkat: 10 lajur × 15 detik. Jumlahkan dua angka, ketik angka satuannya.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Btn, C, MONO, ND, T, useFx } from '../ui/kit';
import { Bar, Card, GhostTalk, Header, pct, Screen } from '../ui/parts';
import { DETIK_PER_LAJUR, keyAt, LAJUR, makeColumns, scoreKraepelin, type Lajur } from '../engine/kraepelin';
import { zainulSays } from '../data/cast';

const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const dec = (n: number) => n.toFixed(1).replace('.', ',');

export default function Kraepelin({ seed, onExit, onDone }: { seed: number; onExit: () => void; onDone: (score: number) => void }) {
  const fx = useFx();
  const cols = useMemo(() => makeColumns(seed), [seed]);
  const [phase, setPhase] = useState<'ready' | 'count' | 'run' | 'done'>('ready');
  const [count, setCount] = useState(3);
  const [L, setL] = useState(0);
  const [given, setGiven] = useState<number[]>([]);
  const [res, setRes] = useState<Lajur[]>([]);
  const [left, setLeft] = useState(DETIK_PER_LAJUR);
  const cur = useRef<Lajur>({ done: 0, wrong: 0 });
  const [flash] = useState(() => new Animated.Value(0));

  // hitung mundur 3-2-1
  useEffect(() => {
    if (phase !== 'count') return;
    fx.tick();
    const t = setTimeout(() => { if (count <= 1) setPhase('run'); else setCount(count - 1); }, 700);
    return () => clearTimeout(t);
  }, [phase, count, fx]);

  // waktu per lajur
  useEffect(() => {
    if (phase !== 'run') return;
    const end = Date.now() + DETIK_PER_LAJUR * 1000;
    const t = setInterval(() => {
      const l = (end - Date.now()) / 1000;
      if (l > 0) { setLeft(l); return; }
      clearInterval(t);
      const done = [...res, cur.current];
      cur.current = { done: 0, wrong: 0 };
      setRes(done);
      setGiven([]);
      if (done.length >= LAJUR) {
        setPhase('done');
        const sc = scoreKraepelin(done);
        if (sc.score >= 0.6) fx.win(); else fx.bad();
        onDone(sc.score);
      } else {
        fx.scare();
        flash.setValue(1);
        Animated.timing(flash, { toValue: 0, duration: 650, useNativeDriver: ND }).start();
        setLeft(DETIK_PER_LAJUR);
        setL(done.length);
      }
    }, 100);
    return () => clearInterval(t);
  // dimulai ulang tiap pindah lajur
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, L]);

  if (phase === 'done') return <KraepResult res={res} onExit={onExit} />;

  const col = cols[Math.min(L, cols.length - 1)];
  const pos = given.length;
  const press = (d: number) => {
    if (phase !== 'run' || pos >= col.length - 1) return;
    fx.tick();
    const ok = keyAt(col, pos) === d;
    cur.current = { done: cur.current.done + 1, wrong: cur.current.wrong + (ok ? 0 : 1) };
    setGiven((g) => [...g, d]);
  };

  // jendela angka: satu yang sudah lewat, pasangan aktif, dan tiga berikutnya
  const rows = [pos - 1, pos, pos + 1, pos + 2, pos + 3];

  return (
    <Screen>
      <Header title="Tes Kraepelin" sub={phase === 'run' ? `Lajur ${L + 1} dari ${LAJUR} · ${given.length} terjawab` : `${LAJUR} lajur × ${DETIK_PER_LAJUR} detik`} onBack={onExit} />
      {phase === 'ready' ? (
        <ScrollView contentContainerStyle={{ padding: 14, gap: 12 }}>
          <Card style={{ gap: 8 }}>
            <T style={st.h}>Cara mengerjakan</T>
            <T style={st.p}>1. Jumlahkan dua angka yang disorot.</T>
            <T style={st.p}>2. Ketik angka SATUAN-nya saja. 7 + 8 = 15 → ketik 5.</T>
            <T style={st.p}>3. Tiap {DETIK_PER_LAJUR} detik terdengar aba-aba PINDAH dan kamu langsung pindah ke lajur baru.</T>
            <T style={st.p}>4. Tidak ada tanda benar/salah selama tes, persis seperti aslinya. Fokus pada kecepatan dan ketelitian.</T>
          </Card>
          <GhostTalk text="Kalau salah, jangan berhenti. Terus saja. Seperti saya: sudah meninggal pun tetap masuk kerja." />
          <Btn label="Mulai" onPress={() => { setCount(3); setLeft(DETIK_PER_LAJUR); setPhase('count'); }} />
        </ScrollView>
      ) : phase === 'count' ? (
        <View style={st.center}><T style={st.count}>{count}</T></View>
      ) : (
        <View style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 14, paddingTop: 8 }}>
            <Bar value={left / DETIK_PER_LAJUR} color={left < 4 ? C.bad : C.gold} h={6} />
          </View>
          <View style={st.strip}>
            {rows.map((k, idx) => (
              <React.Fragment key={k}>
                <View style={[st.digitRow, (k === pos || k === pos + 1) && st.digitOn]}>
                  <T style={[st.digit, k < pos && { opacity: 0.3 }, k > pos + 1 && { opacity: 0.45 }]}>{k >= 0 && k < col.length ? col[k] : ''}</T>
                </View>
                {idx < rows.length - 1 && (
                  <View style={st.slot}>
                    {k === pos ? <T style={st.slotQ}>?</T> : k >= 0 && k < pos ? <T style={st.slotA}>{given[k]}</T> : null}
                  </View>
                )}
              </React.Fragment>
            ))}
          </View>
          <View style={st.pad}>
            {KEYS.map((d) => (
              <Pressable key={d} onPress={() => press(d)} accessibilityRole="button" accessibilityLabel={String(d)}
                style={({ pressed }) => [st.key, d === 0 && st.key0, pressed && { backgroundColor: C.green }]}>
                <T style={st.keyT}>{d}</T>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, st.flash, { opacity: flash }]}>
        <T style={st.flashT}>PINDAH!</T>
      </Animated.View>
    </Screen>
  );
}

function KraepResult({ res, onExit }: { res: Lajur[]; onExit: () => void }) {
  const sc = scoreKraepelin(res);
  const maxDone = Math.max(1, ...res.map((l) => l.done));
  const aspects: [string, string, number, string][] = [
    ['Kecepatan', `${dec(sc.speed)} per lajur`, Math.min(1, sc.speed / 12), sc.verdict.speed],
    ['Ketelitian', pct(sc.accuracy), sc.accuracy, sc.verdict.accuracy],
    ['Keajegan', pct(sc.steadiness), sc.steadiness, sc.verdict.steadiness],
    ['Ketahanan', `${sc.endurance >= 0 ? '+' : '−'}${dec(Math.abs(sc.endurance))}`, Math.max(0, Math.min(1, 0.6 + sc.endurance / 6)), sc.verdict.endurance],
  ];
  return (
    <Screen>
      <Header title="Hasil · Kraepelin" onBack={onExit} />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 28 }}>
        <Card style={{ alignItems: 'center', gap: 4 }}>
          <T style={{ fontSize: 44, fontWeight: '900' }}>{pct(sc.score)}</T>
          <T style={{ color: C.dim }}>{sc.total} jawaban · {sc.wrong} salah</T>
        </Card>
        <GhostTalk text={zainulSays(sc.score)} />
        <Card style={{ gap: 8 }}>
          <T style={st.h}>Grafik kerja per lajur</T>
          <View style={st.chart}>
            {res.map((l, k) => (
              <View key={k} style={st.barCol}>
                <T style={st.barN}>{l.done}</T>
                <View style={st.barArea}>
                  <View style={[st.barFill, { height: `${(l.done / maxDone) * 100}%` }]}>
                    {l.wrong > 0 && <View style={[st.barBad, { height: `${(l.wrong / Math.max(1, l.done)) * 100}%` }]} />}
                  </View>
                </View>
                <T style={st.barN}>{k + 1}</T>
              </View>
            ))}
          </View>
          <T style={{ color: C.dim, fontSize: 12 }}>Hijau = terjawab, merah = salah. Garis yang rata dan tidak menurun di akhir menandakan kerja yang stabil dan tahan lama.</T>
        </Card>
        <Card style={{ gap: 10 }}>
          {aspects.map(([name, val, bar, verdict]) => (
            <View key={name} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T style={{ fontWeight: '700' }}>{name}</T>
                <T style={{ color: C.dim }}>{val} · {verdict}</T>
              </View>
              <Bar value={bar} color={bar >= 0.6 ? C.greenHi : C.gold} />
            </View>
          ))}
        </Card>
        <Btn label="Kembali ke menu" onPress={onExit} />
      </ScrollView>
    </Screen>
  );
}

const st = StyleSheet.create({
  h: { fontWeight: '800', fontSize: 15 },
  p: { color: C.text, lineHeight: 21 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 72, fontWeight: '900', color: C.gold },
  strip: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  digitRow: { width: 96, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  digitOn: { backgroundColor: '#18382A', borderWidth: 2, borderColor: C.greenHi },
  digit: { fontFamily: MONO, fontSize: 30, fontWeight: '900' },
  slot: { height: 24, alignItems: 'center', justifyContent: 'center' },
  slotQ: { color: C.gold, fontWeight: '900', fontSize: 16 },
  slotA: { color: C.dim, fontSize: 14, fontFamily: MONO },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12, paddingTop: 4, justifyContent: 'center' },
  key: { width: '31%', height: 54, borderRadius: 12, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line },
  key0: { width: '96%' },
  keyT: { fontSize: 24, fontWeight: '800' },
  flash: { backgroundColor: 'rgba(179,18,31,0.55)', alignItems: 'center', justifyContent: 'center' },
  flashT: { fontSize: 46, fontWeight: '900', color: '#fff' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 140, gap: 4 },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 2 },
  barArea: { flex: 1, width: '80%', justifyContent: 'flex-end' },
  barFill: { width: '100%', backgroundColor: C.greenHi, borderTopLeftRadius: 4, borderTopRightRadius: 4, justifyContent: 'flex-end', overflow: 'hidden', minHeight: 2 },
  barBad: { width: '100%', backgroundColor: C.bad },
  barN: { fontSize: 10, color: C.dim },
});
