// Jalur MT: Seleksi Terakhir — latihan seleksi Management Trainee bersama hantu asesor.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C, FxProvider } from './src/ui/kit';
import Story from './src/screens/Story';
import { Home, PsiMenu } from './src/screens/Home';
import Quiz, { type QuizKind } from './src/screens/Quiz';
import Kraepelin from './src/screens/Kraepelin';
import Memo from './src/screens/Memo';
import { KRAEP_INTRO, MEMO_INTRO, PROLOG, PSI_INTRO, type Line } from './src/data/cast';
import { EMPTY, load, persist, record, type Save } from './src/store';

type Route =
  | { s: 'boot' }
  | { s: 'home' }
  | { s: 'psi' }
  | { s: 'quiz'; kind: QuizKind; seed: number }
  | { s: 'kraep'; seed: number }
  | { s: 'memo'; n: number }
  | { s: 'story'; lines: Line[]; title: string; seen?: string; then: Route };

const seed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;

export default function App() {
  const [save, setSave] = useState<Save>(EMPTY);
  const [route, setRoute] = useState<Route>({ s: 'boot' });

  useEffect(() => {
    load().then((sv) => {
      setSave(sv);
      setRoute(sv.prolog ? { s: 'home' } : { s: 'story', lines: PROLOG, title: 'Prolog', seen: 'prolog', then: { s: 'home' } });
    });
  }, []);

  const update = (f: (s: Save) => Save) => setSave((s) => { const n = f(s); persist(n); return n; });
  const done = (k: string) => (score: number) => update((s) => record(s, k, score));
  /** Tampilkan intro modul sekali saja, lalu masuk ke tujuan. */
  const withIntro = (key: string, lines: Line[], title: string, to: Route): Route =>
    save.seen[key] ? to : { s: 'story', lines, title, seen: key, then: to };

  let body: React.ReactNode = null;
  switch (route.s) {
    case 'boot': body = <View style={{ flex: 1, backgroundColor: C.night }} />; break;
    case 'story':
      body = (
        <Story key={route.title + route.lines.length} lines={route.lines} title={route.title} onDone={() => {
          const key = route.seen;
          if (key) update((s) => (key === 'prolog' ? { ...s, prolog: true } : { ...s, seen: { ...s.seen, [key]: true } }));
          setRoute(route.then);
        }} />
      );
      break;
    case 'home':
      body = (
        <Home save={save}
          onPsi={() => setRoute(withIntro('psi', PSI_INTRO, 'Ruang tes komputer', { s: 'psi' }))}
          onMemo={() => setRoute(withIntro('memo', MEMO_INTRO, 'Simulasi in-tray', { s: 'memo', n: seed() }))}
          onProlog={() => setRoute({ s: 'story', lines: PROLOG, title: 'Prolog', then: { s: 'home' } })}
          onToggle={(k) => update((s) => ({ ...s, [k]: !s[k] }))} />
      );
      break;
    case 'psi':
      body = (
        <PsiMenu save={save} onBack={() => setRoute({ s: 'home' })}
          onQuiz={(kind) => setRoute({ s: 'quiz', kind, seed: seed() })}
          onKraep={() => setRoute(withIntro('kraep', KRAEP_INTRO, 'Tes Kraepelin', { s: 'kraep', seed: seed() }))} />
      );
      break;
    case 'quiz':
      body = <Quiz key={route.seed} kind={route.kind} seed={route.seed} onExit={() => setRoute({ s: 'psi' })} onDone={done(route.kind)} />;
      break;
    case 'kraep':
      body = <Kraepelin key={route.seed} seed={route.seed} onExit={() => setRoute({ s: 'psi' })} onDone={done('kraep')} />;
      break;
    case 'memo':
      body = <Memo key={route.n} onExit={() => setRoute({ s: 'home' })} onDone={done('memo')} />;
      break;
  }

  return (
    <SafeAreaProvider>
      <FxProvider sound={save.sound} vibrate={save.vibrate}>
        <StatusBar style="light" />
        <View style={{ flex: 1, backgroundColor: C.bg }}>{body}</View>
      </FxProvider>
    </SafeAreaProvider>
  );
}
