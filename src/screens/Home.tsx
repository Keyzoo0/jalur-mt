// Beranda (pilih modul) dan menu psikotes.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { C, T, useFx } from '../ui/kit';
import Avatar from '../ui/Avatar';
import { Bar, Card, GhostTalk, Header, pct, Pill, Screen } from '../ui/parts';
import { PLAYER } from '../data/cast';
import { KINDS, KIND_INFO } from '../engine/psikotes';
import { DETIK_PER_LAJUR, LAJUR } from '../engine/kraepelin';
import { MEMOS, SCENARIO } from '../data/memos';
import { quizCount, quizSeconds, quizTitle, type QuizKind } from './Quiz';
import { streak, today, type Save } from '../store';

const PSI_KEYS: QuizKind[] = [...KINDS, 'campur'];

const GREET = [
  'Selamat datang kembali. Saya sudah menunggu. Secara harfiah, saya tidak punya kegiatan lain.',
  'Latihan sedikit tiap hari lebih baik daripada begadang semalam. Percayalah, saya korban begadang.',
  'Psikotes melatih otak, memo melatih mental. Hantu melatih... kesabaran.',
];

type HomeProps = { save: Save; onPsi: () => void; onMemo: () => void; onProlog: () => void; onToggle: (k: 'sound' | 'vibrate') => void };

export function Home({ save, onPsi, onMemo, onProlog, onToggle }: HomeProps) {
  const fx = useFx();
  const st7 = streak(save.days);
  const psiBest = PSI_KEYS.map((k) => save.best[k] ?? 0);
  const psiAvg = psiBest.reduce((a, b) => a + b, 0) / psiBest.length;
  const playedToday = save.days.includes(today());
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 30 }}>
        <View style={s.hero}>
          <T style={s.kicker}>SENTOSA ABADI GROUP · PROGRAM MT</T>
          <T style={s.logo}>JALUR MT</T>
          <T style={s.tag}>Seleksi Terakhir</T>
        </View>

        <Card style={s.player}>
          <Avatar who="suci" size={64} />
          <View style={{ flex: 1, gap: 2 }}>
            <T style={{ color: C.dim, fontSize: 12 }}>Peserta</T>
            <T style={{ fontSize: 18, fontWeight: '800' }}>{PLAYER}</T>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <Pill label={`🔥 ${st7} hari beruntun`} color={st7 ? '#4A2A10' : C.panel2} fg={st7 ? C.gold : C.dim} />
              <Pill label={playedToday ? '✓ sudah latihan hari ini' : 'belum latihan hari ini'} color={playedToday ? '#173D29' : C.panel2} fg={playedToday ? C.greenHi : C.dim} />
            </View>
          </View>
        </Card>

        <GhostTalk text={GREET[new Date().getDate() % GREET.length]} />

        <Module n="1" title="Psikotes Kilat" desc="Deret angka, hitungan, logika, verbal, simulasi lengkap, dan tes Kraepelin." best={psiAvg} bestLabel="Rata-rata terbaik" onPress={() => { fx.tap(); onPsi(); }} />
        <Module n="2" title="Meja Penuh Memo" desc={`Simulasi in-tray: ${MEMOS.length} memo, ${SCENARIO.minutes} menit, jadi Pjs. Kepala Cabang.`} best={save.best.memo} onPress={() => { fx.tap(); onMemo(); }} />
        <Module n="3" title="Diskusi Kelompok (LGD)" desc="Segera hadir." locked />
        <Module n="4" title="Wawancara STAR" desc="Segera hadir." locked />

        <View style={s.row}>
          <Toggle label="Suara" on={save.sound} onPress={() => onToggle('sound')} />
          <Toggle label="Getar" on={save.vibrate} onPress={() => onToggle('vibrate')} />
          <Pressable onPress={onProlog} style={s.chip} accessibilityRole="button"><T style={s.chipT}>Prolog</T></Pressable>
        </View>
        <T style={s.foot}>Author : Zainul - Engineer PT. Elmecon Multikencana{'\n'}Tokoh & perusahaan fiktif · v1.0</T>
      </ScrollView>
    </Screen>
  );
}

function Module({ n, title, desc, best, bestLabel = 'Terbaik', onPress, locked }: { n: string; title: string; desc: string; best?: number; bestLabel?: string; onPress?: () => void; locked?: boolean }) {
  return (
    <Pressable disabled={locked} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => [s.mod, locked && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.985 }], backgroundColor: C.panel2 }]}>
      <View style={s.num}><T style={s.numT}>{locked ? '🔒' : n}</T></View>
      <View style={{ flex: 1, gap: 4 }}>
        <T style={{ fontSize: 17, fontWeight: '800' }}>{title}</T>
        <T style={{ color: C.dim, fontSize: 13, lineHeight: 18 }}>{desc}</T>
        {!locked && (
          <View style={{ gap: 3, marginTop: 4 }}>
            <Bar value={best ?? 0} color={(best ?? 0) >= 0.6 ? C.greenHi : C.gold} h={5} />
            <T style={{ color: C.dim, fontSize: 11 }}>{best ? `${bestLabel} ${pct(best)}` : 'Belum dicoba'}</T>
          </View>
        )}
      </View>
      {!locked && <T style={{ fontSize: 24, color: C.dim }}>›</T>}
    </Pressable>
  );
}

function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, on && { borderColor: C.greenHi }]} accessibilityRole="switch" accessibilityState={{ checked: on }}>
      <T style={[s.chipT, on && { color: C.greenHi }]}>{label}: {on ? 'nyala' : 'mati'}</T>
    </Pressable>
  );
}

export function PsiMenu({ save, onBack, onQuiz, onKraep }: { save: Save; onBack: () => void; onQuiz: (k: QuizKind) => void; onKraep: () => void }) {
  const fx = useFx();
  const desc = (k: QuizKind) => (k === 'campur' ? 'Campuran semua jenis, seperti tes sungguhan' : KIND_INFO[k].desc);
  const recent = save.runs.slice(-6).reverse();
  return (
    <Screen>
      <Header title="Psikotes Kilat" sub="Soal selalu baru setiap kali dimainkan" onBack={onBack} />
      <ScrollView contentContainerStyle={{ padding: 14, gap: 10, paddingBottom: 28 }}>
        {PSI_KEYS.map((k) => (
          <Test key={k} title={quizTitle(k)} desc={desc(k)} meta={`${quizCount(k)} soal · ${Math.round(quizSeconds(k) / 60)} menit`} best={save.best[k]}
            onPress={() => { fx.tap(); onQuiz(k); }} highlight={k === 'campur'} />
        ))}
        <Test title="Tes Kraepelin" desc="Tes koran: jumlahkan angka secepat dan seteliti mungkin" meta={`${LAJUR} lajur × ${DETIK_PER_LAJUR} detik`} best={save.best.kraep}
          onPress={() => { fx.tap(); onKraep(); }} />
        {recent.length > 0 && (
          <Card style={{ gap: 6 }}>
            <T style={{ fontWeight: '800' }}>Riwayat terakhir</T>
            {recent.map((r, i) => (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T style={{ color: C.dim }}>{r.at} · {label(r.k)}</T>
                <T style={{ color: r.score >= 0.6 ? C.greenHi : C.bad, fontWeight: '700' }}>{pct(r.score)}</T>
              </View>
            ))}
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}
const label = (k: string) => (k === 'kraep' ? 'Kraepelin' : k === 'memo' ? 'In-tray memo' : quizTitle(k as QuizKind));

function Test({ title, desc, meta, best, onPress, highlight }: { title: string; desc: string; meta: string; best?: number; onPress: () => void; highlight?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => [s.test, highlight && { borderColor: C.gold }, pressed && { backgroundColor: C.panel2 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <T style={{ fontSize: 16, fontWeight: '800' }}>{title}</T>
        <T style={{ color: C.dim, fontSize: 13 }}>{desc}</T>
        <T style={{ color: C.dim, fontSize: 11, marginTop: 2 }}>{meta}</T>
      </View>
      <View style={{ alignItems: 'flex-end', minWidth: 52 }}>
        <T style={{ fontWeight: '900', fontSize: 16, color: best ? (best >= 0.6 ? C.greenHi : C.gold) : C.dim }}>{best ? pct(best) : '—'}</T>
        <T style={{ color: C.dim, fontSize: 10 }}>terbaik</T>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: 'center', paddingTop: 10, gap: 2 },
  kicker: { color: C.dim, fontSize: 11, letterSpacing: 1.5, fontWeight: '700' },
  logo: { fontSize: 40, fontWeight: '900', letterSpacing: 4, color: C.text },
  tag: { color: C.ghost, fontSize: 15, fontStyle: 'italic' },
  player: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mod: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.panel, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14 },
  num: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  numT: { fontWeight: '900', color: '#fff' },
  row: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipT: { fontSize: 13, color: C.dim, fontWeight: '700' },
  foot: { textAlign: 'center', color: C.dim, fontSize: 11, lineHeight: 17 },
  test: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 14 },
});
