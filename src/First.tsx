// Frame 0 / slide 1 per the first-frame skill: one document prop (offer letter or pay stub) with the number stamped on it, 3-7 word headline, moving from frame 0.
import React from 'react'
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BLUE, DISPLAY, INK, INK2, ORANGE, PAPER, RULE, SANS, useFonts } from './Take'

export interface FF {
  variant: 'offer' | 'stub' | 'split'
  headline: string // 3-7 words, '\n' allowed
  logo?: string
  docTitle: string // OFFER LETTER / PAY STUB
  org: string // company or job line
  lines: [string, string][] // label, value
  hot: number // index of the line to circle/highlight
  stamp: string // e.g. KEEPS $2,173 LESS
  stampColor?: string
  strike?: boolean
  peek?: string // label on a second letter peeking behind
  split?: { win: { city: string; v: string; sub: string }; lose: { city: string; v: string; sub: string } }
}
const RED = '#D2352B'
const Doc: React.FC<{ f: FF; w: number; fs: number; t: number }> = ({ f, w, fs, t }) => {
  const stampK = interpolate(t, [0, 0.2], [1.25, 1], { extrapolateRight: 'clamp' })
  const stampO = interpolate(t, [0, 0.2], [0.7, 1], { extrapolateRight: 'clamp' })
  return (
    <div style={{ position: 'relative', width: w, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.018) 0 2px, transparent 2px 5px), linear-gradient(160deg,#FFFEFA,#F3EFE6)', borderRadius: 6, padding: `${fs * 1.6}px ${fs * 1.8}px ${fs * 2}px`, boxShadow: '0 30px 60px rgba(20,20,20,0.22), 0 2px 0 rgba(0,0,0,0.04)', transform: 'rotate(-2.2deg)', fontFamily: SANS, color: INK }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: fs * 0.7, borderBottom: `2px solid ${INK}`, paddingBottom: fs * 0.8 }}>
        {f.logo && <img src={staticFile(`logos/${f.logo}.svg`)} style={{ width: fs * 2, height: fs * 2 }} />}
        <div style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 800, fontSize: fs * 1.3 }}>{f.org}</div>
        <div style={{ fontSize: fs * 0.8, letterSpacing: '0.16em', color: INK2 }}>{f.docTitle}</div>
      </div>
      {f.lines.map(([l, v], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'baseline', padding: `${fs * 0.75}px 0`, borderBottom: `1px solid ${RULE}`, fontSize: fs, position: 'relative' }}>
          <div style={{ flex: 1, color: INK2 }}>{l}</div>
          <div style={{ fontFamily: DISPLAY, fontWeight: i === f.hot ? 900 : 700, fontSize: i === f.hot ? fs * 2.4 : fs * 1.15, fontVariantNumeric: 'tabular-nums', position: 'relative' }}>
            {v}
            {i === f.hot && f.strike && <div style={{ position: 'absolute', left: -fs * 0.3, right: -fs * 0.3, top: '50%', height: fs * 0.3, background: RED, transform: 'rotate(-5deg)', borderRadius: 4 }} />}
            {i === f.hot && !f.strike && <div style={{ position: 'absolute', left: -fs * 0.8, right: -fs * 0.8, top: -fs * 0.5, bottom: -fs * 0.4, border: `${fs * 0.22}px solid ${ORANGE}`, borderRadius: '50%', transform: 'rotate(-3deg)' }} />}
          </div>
        </div>
      ))}
      <div style={{ marginTop: fs * 0.9, height: fs * 0.4, width: '62%', background: '#E9E5DC', borderRadius: 4 }} />
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: fs * 1.1 }}><div style={{ transform: `rotate(-7deg) scale(${stampK})`, opacity: stampO, border: `${fs * 0.24}px solid ${f.stampColor ?? RED}`, color: f.stampColor ?? RED, borderRadius: fs * 0.45, padding: `${fs * 0.25}px ${fs * 0.7}px`, fontFamily: DISPLAY, fontWeight: 900, fontSize: fs * 1.7, letterSpacing: '0.02em', whiteSpace: 'nowrap', mixBlendMode: 'multiply' }}>{f.stamp}</div></div>
    </div>
  )
}
const Split: React.FC<{ f: FF; tall: boolean; t: number }> = ({ f, tall, t }) => {
  const s = f.split!
  const k = interpolate(t, [0, 0.25], [1.25, 1], { extrapolateRight: 'clamp' })
  const card = (c: typeof s.win, win: boolean) => (
    <div style={{ flex: 1, background: '#FFFFFF', borderRadius: 10, padding: tall ? '44px 34px 60px' : '34px 30px 44px', boxShadow: '0 24px 50px rgba(20,20,20,0.18)', transform: `rotate(${win ? 2 : -2}deg)`, opacity: win ? 1 : 0.92 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 20, letterSpacing: '0.14em', color: INK2 }}>{f.logo && <img src={staticFile(`logos/${f.logo}.svg`)} style={{ width: 30, height: 30 }} />}{f.docTitle}</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: tall ? 52 : 44, marginTop: 14 }}>{c.city}</div>
      <div style={{ fontFamily: SANS, fontSize: 28, color: INK2, marginTop: 40 }}>left each month</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: tall ? 108 : 92, letterSpacing: '-0.04em', color: win ? BLUE : '#9A9A9A', transform: win ? `scale(${k})` : undefined, transformOrigin: 'left center' }}>{c.v}</div>
      <div style={{ fontFamily: SANS, fontSize: 26, color: INK2, marginTop: 8 }}>{c.sub}</div>
    </div>
  )
  return <div style={{ display: 'flex', gap: 26 }}>{card(s.lose, false)}{card(s.win, true)}</div>
}
export const FirstFrame: React.FC<{ f: FF; tall: boolean; t?: number }> = ({ f, tall, t }) => {
  useFonts()
  const fr = useCurrentFrame()
  const tt = t ?? fr / 30
  const push = 1 + Math.min(tt, 4) * 0.012
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 55%, #4A3F35 0%, #241E19 60%, #120F0C 100%)' }}>
      <div style={{ position: 'absolute', left: tall ? 64 : 70, right: tall ? 64 : 70, top: tall ? 236 : 76, fontFamily: DISPLAY, fontWeight: 900, fontSize: tall ? 92 : 84, lineHeight: 0.98, letterSpacing: '-0.035em', color: '#FFFFFF', whiteSpace: 'pre-line', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>{f.headline}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: tall ? 540 : 340, display: 'flex', justifyContent: 'center', transform: `scale(${push})` }}>
        {f.peek && f.variant !== 'split' && <div style={{ position: 'absolute', left: tall ? 150 : 140, top: tall ? -70 : -50, width: tall ? 860 : 820, height: tall ? 400 : 330, background: 'linear-gradient(160deg,#FAF8F2,#E9E4D8)', borderRadius: 6, transform: 'rotate(5deg)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', padding: '22px 30px', fontFamily: SANS, fontSize: tall ? 30 : 26, color: INK2 }}>{f.peek}</div>}
        {f.variant === 'split' ? <div style={{ width: tall ? 920 : 900 }}><Split f={f} tall={tall} t={tt} /></div> : <Doc f={f} w={tall ? 900 : 880} fs={tall ? 40 : 32} t={tt} />}
      </div>
    </AbsoluteFill>
  )
}
export const FFStill: React.FC<{ ff: FF; tall: boolean }> = ({ ff, tall }) => <FirstFrame f={ff} tall={tall} />
