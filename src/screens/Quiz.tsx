// Layar psikotes: soal pilihan ganda A–E dengan waktu total, navigasi bebas, lalu hasil & pembahasan.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { Btn, C, MONO, T, useFx } from '../ui/kit';
import { Bar, Card, GhostTalk, Header, mmss, pct, Pill, Screen, useCountdown } from '../ui/parts';
import { KIND_INFO, LETTERS, makeSet, type Kind, type Q } from '../engine/psikotes';
import { zainulSays } from '../data/cast';

export type QuizKind = Kind | 'campur';
export const quizCount = (k: QuizKind) => (k === 'campur' ? 20 : 10);
export const quizSeconds = (k: QuizKind) => (k === 'campur' ? 20 * 45 : 10 * KIND_INFO[k].sec);
export const quizTitle = (k: QuizKind) => (k === 'campur' ? 'Simulasi Psikotes' : KIND_INFO[k].title);

const LOW = ['Waktu... hampir... habis...', 'Jangan terpaku satu soal. Saya dulu terpaku satu sel, lalu... ya begini.', 'Tik... tok... Itu bukan jam. Itu saya.'];

export default function Quiz({ kind, seed, onExit, onDone }: { kind: QuizKind; seed: number; onExit: () => void; onDone: (score: number) => void }) {
  const fx = useFx();
  const qs = useMemo(() => makeSet(seed, kind, quizCount(kind)), [seed, kind]);
  const total = quizSeconds(kind);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<(number | null)[]>(() => qs.map(() => null));
  const [phase, setPhase] = useState<'run' | 'confirm' | 'done'>('run');
  const [usedSec, setUsedSec] = useState(0);
  const navRef = useRef<ScrollViewInstance>(null);

  const left = useCountdown(total, phase !== 'done', () => { if (phase !== 'done') finish(); });
  function finish() {
    setUsedSec(Math.round(total - left));
    setPhase('done');
    const r = qs.filter((q, k) => ans[k] === q.answer).length / qs.length;
    if (r >= 0.6) fx.win(); else fx.bad();
    onDone(r);
  }

  if (phase === 'done') return <QuizResult qs={qs} ans={ans} kind={kind} usedSec={usedSec} total={total} onExit={onExit} />;

  const q = qs[i];
  const answered = ans.filter((a) => a !== null).length;
  const low = left < total * 0.2;
  const go = (k: number) => {
    setI(k);
    navRef.current?.scrollTo({ x: Math.max(0, k * 36 - 120), animated: true });
  };
  const pick = (o: number) => { fx.tap(); setAns((a) => a.map((x, k) => (k === i ? o : x))); };

  return (
    <Screen>
      <Header title={quizTitle(kind)} sub={`Soal ${i + 1} dari ${qs.length} · terjawab ${answered}`} onBack={onExit}
        right={<View style={[st.clock, low && { backgroundColor: C.blood }]}><T style={st.clockT}>{mmss(left)}</T></View>} />
      <View style={{ paddingHorizontal: 14, paddingTop: 8 }}>
        <Bar value={left / total} color={low ? C.bad : C.gold} h={4} />
      </View>
      <ScrollView ref={navRef} horizontal showsHorizontalScrollIndicator={false} style={st.navWrap} contentContainerStyle={st.nav}>
        {qs.map((_, k) => (
          <Pressable key={k} onPress={() => go(k)} accessibilityRole="button" accessibilityLabel={`Soal ${k + 1}`}
            style={[st.navDot, ans[k] !== null && st.navDone, k === i && st.navCur]}>
            <T style={[st.navT, ans[k] !== null && { color: '#06130C' }]}>{k + 1}</T>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 24 }}>
        <Card>
          <Pill label={q.sub} color="#22392C" fg={C.greenHi} />
          <T style={[st.prompt, q.kind === 'deret' && st.seq]}>{q.prompt}</T>
        </Card>
        {q.options.map((o, k) => {
          const on = ans[i] === k;
          return (
            <Pressable key={k} onPress={() => pick(k)} accessibilityRole="radio" accessibilityState={{ checked: on }}
              style={({ pressed }) => [st.opt, on && st.optOn, pressed && { transform: [{ scale: 0.985 }] }]}>
              <View style={[st.letter, on && { backgroundColor: C.greenHi }]}><T style={[st.letterT, on && { color: '#06130C' }]}>{LETTERS[k]}</T></View>
              <T style={st.optT}>{o}</T>
            </Pressable>
          );
        })}
        {low && <GhostTalk size={52} text={LOW[i % LOW.length]} />}
      </ScrollView>

      <View style={st.foot}>
        <Btn small kind="ghost" label="‹ Sebelumnya" disabled={i === 0} onPress={() => go(i - 1)} style={{ flex: 1 }} />
        {i < qs.length - 1
          ? <Btn small label="Berikutnya ›" onPress={() => go(i + 1)} style={{ flex: 1 }} />
          : <Btn small label="Selesai" onPress={() => setPhase('confirm')} style={{ flex: 1 }} />}
      </View>

      {phase === 'confirm' && (
        <View style={st.modalBg}>
          <Card style={{ gap: 12, width: '100%' }}>
            <T style={{ fontSize: 17, fontWeight: '800' }}>Kumpulkan jawaban?</T>
            <T style={{ color: C.dim }}>{answered < qs.length ? `Masih ada ${qs.length - answered} soal belum dijawab. Di psikotes sungguhan, menebak tidak dikurangi nilai.` : 'Semua soal sudah dijawab.'}</T>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn small kind="ghost" label="Periksa lagi" onPress={() => setPhase('run')} style={{ flex: 1 }} />
              <Btn small label="Kumpulkan" onPress={finish} style={{ flex: 1 }} />
            </View>
          </Card>
        </View>
      )}
    </Screen>
  );
}

function QuizResult({ qs, ans, kind, usedSec, total, onExit }: { qs: Q[]; ans: (number | null)[]; kind: QuizKind; usedSec: number; total: number; onExit: () => void }) {
  const [review, setReview] = useState(false);
  const right = qs.filter((q, k) => ans[k] === q.answer).length;
  const r = right / qs.length;
  const bySub = useMemo(() => {
    const m = new Map<string, { got: number; n: number }>();
    qs.forEach((q, k) => { const e = m.get(q.sub) ?? { got: 0, n: 0 }; e.n++; if (ans[k] === q.answer) e.got++; m.set(q.sub, e); });
    return [...m.entries()];
  }, [qs, ans]);

  return (
    <Screen>
      <Header title={`Hasil · ${quizTitle(kind)}`} onBack={onExit} />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 28 }}>
        <Card style={{ alignItems: 'center', gap: 6 }}>
          <T style={st.big}>{right}<T style={st.bigSm}> / {qs.length}</T></T>
          <T style={{ color: r >= 0.6 ? C.greenHi : C.bad, fontWeight: '800' }}>{r >= 0.75 ? 'LOLOS — kuat' : r >= 0.6 ? 'LOLOS — tipis' : 'BELUM LOLOS'} · {pct(r)}</T>
          <T style={{ color: C.dim, fontSize: 12 }}>Waktu terpakai {mmss(usedSec)} dari {mmss(total)}</T>
        </Card>
        <GhostTalk text={zainulSays(r)} />
        <Card style={{ gap: 10 }}>
          <T style={st.h}>Per jenis soal</T>
          {bySub.map(([sub, e]) => (
            <View key={sub} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T>{sub}</T><T style={{ color: C.dim }}>{e.got}/{e.n}</T></View>
              <Bar value={e.got / e.n} color={e.got / e.n >= 0.6 ? C.greenHi : C.bad} />
            </View>
          ))}
        </Card>
        <Btn kind="ghost" label={review ? 'Tutup pembahasan' : 'Lihat pembahasan'} onPress={() => setReview(!review)} />
        {review && qs.map((q, k) => {
          const ok = ans[k] === q.answer;
          return (
            <Card key={k} style={{ gap: 6, borderColor: ok ? '#1F6B45' : '#6B2A2A' }}>
              <T style={{ color: ok ? C.greenHi : C.bad, fontWeight: '800', fontSize: 12 }}>{k + 1}. {q.sub} · {ok ? 'Benar' : ans[k] === null ? 'Tidak dijawab' : 'Salah'}</T>
              <T style={[{ fontSize: 15 }, q.kind === 'deret' && { fontFamily: MONO }]}>{q.prompt}</T>
              {!ok && ans[k] !== null && <T style={{ color: C.bad }}>Jawabanmu: {LETTERS[ans[k]!]}. {q.options[ans[k]!]}</T>}
              <T style={{ color: C.greenHi }}>Kunci: {LETTERS[q.answer]}. {q.options[q.answer]}</T>
              <T style={{ color: C.dim, lineHeight: 20 }}>{q.explain}</T>
            </Card>
          );
        })}
        <Btn label="Kembali ke menu" onPress={onExit} />
      </ScrollView>
    </Screen>
  );
}

const st = StyleSheet.create({
  clock: { backgroundColor: C.panel2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  clockT: { fontFamily: MONO, fontWeight: '800', fontSize: 15 },
  navWrap: { flexGrow: 0 },
  nav: { paddingHorizontal: 14, paddingVertical: 10, gap: 6 },
  navDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  navDone: { backgroundColor: C.greenHi, borderColor: C.greenHi },
  navCur: { borderColor: C.gold, borderWidth: 2 },
  navT: { fontSize: 12, fontWeight: '700' },
  prompt: { fontSize: 17, lineHeight: 25, marginTop: 10, fontWeight: '600' },
  seq: { fontFamily: MONO, fontSize: 20, lineHeight: 30, fontWeight: '800', textAlign: 'center' },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.line, paddingVertical: 12, paddingHorizontal: 12, minHeight: 52 },
  optOn: { borderColor: C.greenHi, backgroundColor: '#18382A' },
  letter: { width: 30, height: 30, borderRadius: 15, backgroundColor: C.panel2, alignItems: 'center', justifyContent: 'center' },
  letterT: { fontWeight: '900' },
  optT: { flex: 1, fontSize: 15, lineHeight: 21 },
  foot: { flexDirection: 'row', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: C.line },
  modalBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 20 },
  big: { fontSize: 44, fontWeight: '900' },
  bigSm: { fontSize: 20, color: C.dim, fontWeight: '700' },
  h: { fontWeight: '800', fontSize: 15 },
});
