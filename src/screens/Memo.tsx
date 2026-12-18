// Simulasi in-tray: baca memo, putuskan tindakan, lalu lihat skor per kompetensi.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Btn, C, MONO, T, useFx } from '../ui/kit';
import { Bar, Card, GhostTalk, Header, mmss, pct, Pill, Screen, useCountdown } from '../ui/parts';
import { CATS, COMPS, MEMOS, SCENARIO, scoreMemos, TEAM, type Cat, type Comp, type Memo as M } from '../data/memos';
import { zainulSays } from '../data/cast';

type Picks = Record<string, number>;

export default function Memo({ onExit, onDone }: { onExit: () => void; onDone: (score: number) => void }) {
  const fx = useFx();
  const total = SCENARIO.minutes * 60;
  const [phase, setPhase] = useState<'brief' | 'run' | 'confirm' | 'done'>('brief');
  const [open, setOpen] = useState<string | null>(null);
  const [picks, setPicks] = useState<Picks>({});
  const [team, setTeam] = useState(false);
  const running = phase === 'run' || phase === 'confirm';
  const left = useCountdown(total, running, () => { if (phase !== 'done') finish(); });

  function finish() {
    setOpen(null);
    setPhase('done');
    const r = scoreMemos(picks).ratio;
    if (r >= 0.6) fx.win(); else fx.bad();
    onDone(r);
  }

  if (phase === 'brief') {
    return (
      <Screen>
        <Header title="Meja Penuh Memo" sub="Simulasi in-tray" onBack={onExit} />
        <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 28 }}>
          <Card style={{ gap: 8 }}>
            <T style={st.h}>{SCENARIO.title}</T>
            <T style={st.p}>{SCENARIO.text}</T>
            <T style={[st.p, { color: C.gold }]}>Waktu: {SCENARIO.minutes} menit untuk {MEMOS.length} memo.</T>
          </Card>
          <Card style={{ gap: 8 }}>
            <T style={st.h}>Empat pilihan tindakan</T>
            {(Object.keys(CATS) as Cat[]).map((c) => (
              <View key={c} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Pill label={`${CATS[c].icon} ${CATS[c].label}`} color={CATS[c].color} fg="#0B0F0D" />
              </View>
            ))}
            <T style={[st.p, { color: C.dim }]}>Tiap memo menawarkan satu tindakan spesifik per kategori. Pilih yang paling tepat untuk seorang pimpinan.</T>
          </Card>
          <TeamCard />
          <GhostTalk text="Delegasi itu bukan melempar pekerjaan. Delegasi itu... ah, nanti kamu lihat sendiri di nilai akhir. Hihihi." />
          <Btn label={`Mulai (${SCENARIO.minutes} menit)`} onPress={() => setPhase('run')} />
        </ScrollView>
      </Screen>
    );
  }
  if (phase === 'done') return <MemoResult picks={picks} onExit={onExit} />;

  const low = left < 120;
  const done = Object.keys(picks).length;
  const memo = open ? MEMOS.find((m) => m.id === open)! : null;
  const clock = <View style={[st.clock, low && { backgroundColor: C.blood }]}><T style={st.clockT}>{mmss(left)}</T></View>;

  if (memo) {
    const pick = (k: number) => {
      fx.tap();
      setPicks((p) => ({ ...p, [memo.id]: k }));
      // lanjut otomatis ke memo berikutnya yang belum ditangani
      const next = MEMOS.find((m) => m.id !== memo.id && picks[m.id] === undefined);
      setTimeout(() => setOpen(next ? next.id : null), 260);
    };
    return (
      <Screen>
        <Header title={memo.subject} sub={`Memo ${MEMOS.indexOf(memo) + 1} dari ${MEMOS.length}`} onBack={() => setOpen(null)} right={clock} />
        <ScrollView contentContainerStyle={{ padding: 14, gap: 10, paddingBottom: 28 }}>
          <View style={st.paper}>
            <View style={st.paperHead}>
              <T style={st.from}>Dari: {memo.from}</T>
              <T style={st.time}>{memo.time}</T>
            </View>
            <T style={st.role}>{memo.role}</T>
            <T style={st.subj}>{memo.subject}</T>
            <T style={st.body}>{memo.body}</T>
          </View>
          <T style={{ color: C.dim, fontSize: 13 }}>Tindakanmu:</T>
          {memo.opts.map((o, k) => {
            const on = picks[memo.id] === k;
            return (
              <Pressable key={k} onPress={() => pick(k)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                style={({ pressed }) => [st.opt, { borderLeftColor: CATS[o.cat].color }, on && st.optOn, pressed && { transform: [{ scale: 0.985 }] }]}>
                <T style={[st.cat, { color: CATS[o.cat].color }]}>{CATS[o.cat].icon} {CATS[o.cat].label.toUpperCase()}</T>
                <T style={st.optT}>{o.text}</T>
              </Pressable>
            );
          })}
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Meja Pjs. Kepala Cabang" sub={`${done} dari ${MEMOS.length} memo ditangani`} onBack={onExit} right={clock} />
      <View style={{ paddingHorizontal: 14, paddingTop: 8 }}><Bar value={left / total} color={low ? C.bad : C.gold} h={4} /></View>
      <ScrollView contentContainerStyle={{ padding: 14, gap: 8, paddingBottom: 20 }}>
        {low && <GhostTalk size={48} text="Dua menit lagi kantor tutup. Saya dulu juga bilang 'sebentar lagi'... lalu terjebak di sini selamanya." />}
        {MEMOS.map((m) => {
          const k = picks[m.id];
          const c = k === undefined ? null : m.opts[k].cat;
          return (
            <Pressable key={m.id} onPress={() => { fx.tap(); setOpen(m.id); }} accessibilityRole="button"
              style={({ pressed }) => [st.row, c && { borderLeftColor: CATS[c].color }, pressed && { backgroundColor: C.panel2 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <T style={[st.rowFrom, m.from === 'Pak Zainul' && { color: C.ghost }]} numberOfLines={1}>{m.from}</T>
                  <T style={st.time}>{m.time}</T>
                </View>
                <T style={st.rowSubj} numberOfLines={1}>{m.subject}</T>
              </View>
              {c ? <Pill label={CATS[c].icon} color={CATS[c].color} /> : <View style={st.unread} />}
            </Pressable>
          );
        })}
        <Btn kind="ghost" small label={team ? 'Sembunyikan tim cabang' : 'Lihat tim cabang'} onPress={() => setTeam(!team)} />
        {team && <TeamCard />}
      </ScrollView>
      <View style={st.foot}>
        <Btn label={`Selesai & serahkan (${done}/${MEMOS.length})`} onPress={() => setPhase('confirm')} />
      </View>
      {phase === 'confirm' && (
        <View style={st.modalBg}>
          <Card style={{ gap: 12, width: '100%' }}>
            <T style={{ fontSize: 17, fontWeight: '800' }}>Serahkan keputusanmu?</T>
            <T style={{ color: C.dim }}>{done < MEMOS.length ? `${MEMOS.length - done} memo belum ditangani dan akan bernilai nol.` : 'Semua memo sudah ditangani.'}</T>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn small kind="ghost" label="Kembali" onPress={() => setPhase('run')} style={{ flex: 1 }} />
              <Btn small label="Serahkan" onPress={finish} style={{ flex: 1 }} />
            </View>
          </Card>
        </View>
      )}
    </Screen>
  );
}

function TeamCard() {
  return (
    <Card style={{ gap: 6 }}>
      <T style={st.h}>Tim cabang</T>
      {TEAM.map((t) => (
        <View key={t.name} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <T style={{ fontWeight: '700' }}>{t.name}</T>
          <T style={{ color: C.dim, flexShrink: 1, textAlign: 'right' }}>{t.role}</T>
        </View>
      ))}
    </Card>
  );
}

function MemoResult({ picks, onExit }: { picks: Picks; onExit: () => void }) {
  const r = scoreMemos(picks);
  const [review, setReview] = useState(false);
  return (
    <Screen>
      <Header title="Hasil · Meja Penuh Memo" onBack={onExit} />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: 28 }}>
        <Card style={{ alignItems: 'center', gap: 4 }}>
          <T style={{ fontSize: 44, fontWeight: '900' }}>{pct(r.ratio)}</T>
          <T style={{ color: C.dim }}>{r.total} dari {r.max} poin{r.untouched ? ` · ${r.untouched} memo terlewat` : ''}</T>
        </Card>
        <GhostTalk text={zainulSays(r.ratio)} />
        <Card style={{ gap: 10 }}>
          <T style={st.h}>Kompetensi assessment center</T>
          {(Object.keys(COMPS) as Comp[]).map((c) => {
            const v = r.byComp[c].max ? r.byComp[c].got / r.byComp[c].max : 0;
            return (
              <View key={c} style={{ gap: 4 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T>{COMPS[c]}</T><T style={{ color: C.dim }}>{pct(v)}</T></View>
                <Bar value={v} color={v >= 0.7 ? C.greenHi : v >= 0.5 ? C.gold : C.bad} />
              </View>
            );
          })}
        </Card>
        <Card style={{ gap: 8 }}>
          <T style={st.h}>Pola keputusanmu</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {(Object.keys(CATS) as Cat[]).map((c) => <Pill key={c} label={`${CATS[c].icon} ${CATS[c].label}: ${r.catMix[c]}`} color={CATS[c].color} fg="#0B0F0D" />)}
          </View>
          <T style={{ color: C.dim, fontSize: 13, lineHeight: 19 }}>{advice(r.catMix, r.untouched)}</T>
        </Card>
        <Btn kind="ghost" label={review ? 'Tutup pembahasan' : 'Lihat pembahasan tiap memo'} onPress={() => setReview(!review)} />
        {review && MEMOS.map((m) => <MemoReview key={m.id} m={m} k={picks[m.id]} />)}
        <Btn label="Kembali ke menu" onPress={onExit} />
      </ScrollView>
    </Screen>
  );
}

function advice(mix: Record<Cat, number>, untouched: number): string {
  if (untouched >= 4) return `${untouched} memo tidak sempat disentuh. Di in-tray, baca sekilas semua memo dulu, tandai yang mendesak, baru putuskan satu per satu.`;
  if (mix.K >= 6) return 'Kamu cenderung mengerjakan semuanya sendiri. Pimpinan yang baik membagi pekerjaan ke orang yang tepat.';
  if (mix.D >= 7) return 'Kamu banyak mendelegasikan. Bagus, asal hal yang hanya boleh diputuskan pimpinan (wewenang, integritas, pelanggan besar) tetap kamu pegang.';
  if (mix.A >= 4) return 'Cukup banyak memo kamu abaikan. Pastikan yang diabaikan memang tidak penting, bukan sekadar merepotkan.';
  return 'Campuran keputusanmu seimbang: ada yang dikerjakan, didelegasikan, dijadwalkan, dan diabaikan.';
}

function MemoReview({ m, k }: { m: M; k: number | undefined }) {
  const best = m.opts.findIndex((o) => o.score === 3);
  const mine = k === undefined ? null : m.opts[k];
  const ok = k === best;
  return (
    <Card style={{ gap: 6, borderColor: ok ? '#1F6B45' : '#6B4A2A' }}>
      <T style={{ fontWeight: '800' }}>{m.subject}</T>
      <T style={{ color: C.dim, fontSize: 12 }}>{m.from} · {m.tags.map((t) => COMPS[t]).join(', ')}</T>
      {mine ? (
        <T style={{ color: ok ? C.greenHi : C.gold }}>Pilihanmu ({mine.score}/3): {CATS[mine.cat].icon} {mine.text}</T>
      ) : <T style={{ color: C.bad }}>Tidak ditangani (0/3)</T>}
      {mine && !ok && <T style={{ color: C.dim, lineHeight: 19 }}>{mine.why}</T>}
      {!ok && <T style={{ color: C.greenHi }}>Terbaik: {CATS[m.opts[best].cat].icon} {m.opts[best].text}</T>}
      <T style={{ color: C.dim, lineHeight: 19 }}>{m.opts[best].why}</T>
    </Card>
  );
}

const st = StyleSheet.create({
  h: { fontWeight: '800', fontSize: 15 },
  p: { lineHeight: 21 },
  clock: { backgroundColor: C.panel2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  clockT: { fontFamily: MONO, fontWeight: '800', fontSize: 15 },
  paper: { backgroundColor: '#F4F1E8', borderRadius: 10, padding: 14, gap: 4 },
  paperHead: { flexDirection: 'row', justifyContent: 'space-between' },
  from: { color: '#1F2622', fontWeight: '800' },
  time: { color: C.dim, fontSize: 12, fontFamily: MONO },
  role: { color: '#5C6B63', fontSize: 12 },
  subj: { color: '#1F2622', fontWeight: '800', fontSize: 16, marginTop: 6 },
  body: { color: '#1F2622', fontSize: 15, lineHeight: 22, marginTop: 4 },
  opt: { backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.line, borderLeftWidth: 5, padding: 12, gap: 4 },
  optOn: { backgroundColor: '#18382A', borderColor: C.greenHi },
  cat: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  optT: { fontSize: 15, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.line, borderLeftWidth: 5, borderLeftColor: C.line, padding: 12 },
  rowFrom: { fontWeight: '800', flexShrink: 1 },
  rowSubj: { color: C.dim, fontSize: 13 },
  unread: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.gold },
  foot: { padding: 12, borderTopWidth: 1, borderTopColor: C.line },
  modalBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 20 },
});
