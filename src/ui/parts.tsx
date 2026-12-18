// Komponen kecil bersama: kepala layar, bilah progres, hitung mundur, balon bicara hantu.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, ViewStyle, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Avatar from './Avatar';
import { C, ND, T } from './kit';

export const pct = (r: number) => `${Math.round(r * 100)}%`;
export const mmss = (sec: number) => { const s = Math.max(0, Math.ceil(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function Screen({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return <View style={[{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top, paddingBottom: insets.bottom }, style]}>{children}</View>;
}

export function Header({ title, onBack, right, sub }: { title: string; onBack?: () => void; right?: React.ReactNode; sub?: string }) {
  return (
    <View style={st.head}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel="Kembali" style={st.back}><T style={st.backT}>‹</T></Pressable>
      ) : <View style={{ width: 8 }} />}
      <View style={{ flex: 1 }}>
        <T style={st.title} numberOfLines={1}>{title}</T>
        {sub ? <T style={st.sub} numberOfLines={1}>{sub}</T> : null}
      </View>
      {right}
    </View>
  );
}

export function Bar({ value, color = C.greenHi, h = 6, track = C.line }: { value: number; color?: string; h?: number; track?: string }) {
  return (
    <View style={{ height: h, borderRadius: h, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', backgroundColor: color, borderRadius: h }} />
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[st.card, style]}>{children}</View>;
}

/** Hitung mundur berbasis jam dinding (tidak melenceng walau tab browser sempat tidur). */
export function useCountdown(totalSec: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(totalSec);
  const end = useRef(0);
  const cb = useRef(onEnd);
  useEffect(() => { cb.current = onEnd; });
  useEffect(() => {
    if (!running) return;
    end.current = Date.now() + left * 1000;
    const t = setInterval(() => {
      const l = (end.current - Date.now()) / 1000;
      if (l <= 0) { clearInterval(t); setLeft(0); cb.current(); } else setLeft(l);
    }, 200);
    return () => clearInterval(t);
  // hanya dimulai ulang saat status berjalan berubah
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return left;
}

/** Pak Zainul melayang dengan balon bicara. */
export function GhostTalk({ text, size = 64, style }: { text: string; size?: number; style?: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(v, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ]));
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <View style={[st.gRow, style]}>
      <Animated.View style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] }}>
        <Avatar who="zainul" size={size} />
      </Animated.View>
      <View style={st.bubble}>
        <View style={st.tail} />
        <T style={st.gName}>Pak Zainul</T>
        <T style={st.gText}>{text}</T>
      </View>
    </View>
  );
}

export function Pill({ label, color = C.panel2, fg = C.text }: { label: string; color?: string; fg?: string }) {
  return <View style={[st.pill, { backgroundColor: color }]}><T style={[st.pillT, { color: fg }]}>{label}</T></View>;
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, minHeight: 52, borderBottomWidth: 1, borderBottomColor: C.line },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  backT: { fontSize: 30, lineHeight: 32, color: C.text, marginTop: -3 },
  title: { fontSize: 17, fontWeight: '800' },
  sub: { fontSize: 12, color: C.dim },
  card: { backgroundColor: C.panel, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14 },
  gRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  bubble: { flex: 1, backgroundColor: '#071B19', borderColor: '#1F6B60', borderWidth: 1, borderRadius: 12, padding: 10, marginTop: 4 },
  tail: { position: 'absolute', left: -6, top: 16, width: 10, height: 10, backgroundColor: '#071B19', borderLeftWidth: 1, borderBottomWidth: 1, borderColor: '#1F6B60', transform: [{ rotate: '45deg' }] },
  gName: { color: C.ghost, fontSize: 11, fontWeight: '800', marginBottom: 2 },
  gText: { color: '#BFFFF3', fontSize: 14, lineHeight: 20 },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, alignSelf: 'flex-start' },
  pillT: { fontSize: 11, fontWeight: '800' },
});
