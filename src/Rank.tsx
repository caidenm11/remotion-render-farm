// Ranked "where X keep the most after rent" carousel + reel. Same palette and type as Take.tsx.
import React from 'react'
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { FirstFrame } from './First'
import { BLUE, DISPLAY, HeroCard, INK, INK2, ORANGE, ORANGE_TEXT, PAPER, RULE, SANS, TAX, money, useFonts } from './Take'

export interface Row { city: string; cur: string; n: number; pay: number; tax: number; rent: number; left: number; rent_n: number }
export interface Co { company: string; city: string; cur: string; n: number; monthly: number }
export interface RankCopy { kicker: string; title: string; sub: string; hookA: string; hookB: string; source: string; rentNote: string; closer: string; closerSub: string; coTitle: string; coSub: string; method: string[] }
export interface RankProps { rows: Row[]; companies: Co[]; copy: RankCopy; slide?: number; slug: string; vo?: { total: number; lines: { id: string; text: string; start: number; end: number; words: { start: number; end: number; text: string }[] }[] } }

const cur = (r: { cur: string }, v: number) => money(v) + (r.cur === 'CAD' ? ' CAD' : '')
const Foot: React.FC<{ text: string; n: number }> = ({ text, n }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, display: 'flex', alignItems: 'flex-end', gap: 30, fontFamily: SANS, fontSize: 19, lineHeight: 1.35, color: INK2 }}>
    <div style={{ flex: 1 }}>{text}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: INK, whiteSpace: 'nowrap' }}>RentCloser · {n}/6</div>
  </div>
)
const Bar: React.FC<{ r: Row; w: number; max: number; h?: number; p?: number }> = ({ r, w, max, h = 44, p = 1 }) => {
  const s = [{ v: r.tax, c: TAX[1] }, { v: r.rent, c: ORANGE }, { v: Math.max(0, r.left), c: BLUE }]
  let x = 0
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      {s.map((g, i) => { const ww = (g.v / max) * w * p; const el = <div key={i} style={{ position: 'absolute', left: x, top: 0, height: h, width: Math.max(0, ww - 3), background: g.c, borderRadius: i === 0 ? '6px 0 0 6px' : i === 2 ? '0 6px 6px 0' : 0 }} />; x += ww; return el })}
    </div>
  )
}
const Legend: React.FC = () => (
  <div style={{ display: 'flex', gap: 28, fontFamily: SANS, fontSize: 23, color: INK }}>
    {[['Tax + payroll', TAX[1]], ['Rent, median room', ORANGE], ['Left over', BLUE]].map(([l, c]) => <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 18, height: 18, borderRadius: 4, background: c }} />{l}</span>)}
  </div>
)

export const RankSlide: React.FC<RankProps> = (p) => {
  useFonts()
  const { rows, copy, slide = 1 } = p
  const frame: React.CSSProperties = { background: PAPER, color: INK, padding: '84px 80px' }
  const max = Math.max(...rows.map((r) => r.pay))
  const hero = (copy as any).hero
  const ffs = (copy as any).ff
  if (slide === 1 && ffs) return (<AbsoluteFill><FirstFrame f={ffs} tall={false} t={1} /><div style={{ position: 'absolute', left: 80, right: 80, bottom: 40, fontFamily: SANS, fontSize: 19, lineHeight: 1.35, color: '#C9C2B6', display: 'flex', gap: 30, alignItems: 'flex-end' }}><div style={{ flex: 1 }}>{copy.source}</div><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: '#FFFFFF' }}>RentCloser · 1/6</div></div></AbsoluteFill>)
  if (slide === 1 && hero) return (<AbsoluteFill><HeroCard h={hero} tall={false} /><Foot text={copy.source} n={1} /></AbsoluteFill>)
  if (slide === 1)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40 }}>{copy.kicker}</div>
        <div style={{ marginTop: 30, height: 3, background: INK }} />
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: 44, whiteSpace: 'pre-line' }}>{copy.title}</div>
        <div style={{ fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: INK2, marginTop: 26, maxWidth: 900 }}>{copy.sub}</div>
        <div style={{ marginTop: 44 }}>
          {rows.map((r, i) => (
            <div key={r.city} style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 16 }}>
              <div style={{ width: 44, fontFamily: DISPLAY, fontWeight: 900, fontSize: 34, color: i === 0 ? BLUE : INK2 }}>{i + 1}</div>
              <div style={{ width: 250, fontFamily: DISPLAY, fontWeight: 800, fontSize: 34 }}>{r.city}</div>
              <div style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 900, fontSize: 46, color: i === 0 ? BLUE : INK, fontVariantNumeric: 'tabular-nums' }}>{cur(r, r.left)}</div>
            </div>
          ))}
        </div>
        <div style={{ fontFamily: SANS, fontSize: 26, color: INK2, marginTop: 18 }}>left each month while interning, after tax and a room</div>
        <Foot text={copy.source} n={1} />
      </AbsoluteFill>
    )
  if (slide === 2)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.03em' }}>Where the paycheck goes</div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: INK2, marginTop: 12 }}>Monthly, full-time intern pay, to scale.</div>
        <div style={{ marginTop: 28 }}><Legend /></div>
        {rows.map((r) => (
          <div key={r.city} style={{ marginTop: 30 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', fontFamily: DISPLAY }}>
              <div style={{ fontWeight: 800, fontSize: 34, flex: 1 }}>{r.city} <span style={{ fontFamily: SANS, fontWeight: 400, fontSize: 22, color: INK2 }}>{r.n} postings</span></div>
              <div style={{ fontWeight: 900, fontSize: 38, color: BLUE }}>{cur(r, r.left)}</div>
            </div>
            <div style={{ marginTop: 8 }}><Bar r={r} w={920 * (r.pay / max)} max={r.pay} /></div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: INK2, marginTop: 6 }}>{cur(r, r.pay)} pay − {money(r.tax)} tax − <span style={{ color: ORANGE_TEXT }}>{money(r.rent)} room</span></div>
          </div>
        ))}
        <Foot text={copy.source} n={2} />
      </AbsoluteFill>
    )
  if (slide === 3)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.03em' }}>{copy.coTitle}</div>
        <div style={{ fontFamily: SANS, fontSize: 30, color: INK2, marginTop: 12 }}>{copy.coSub}</div>
        <div style={{ marginTop: 30, height: 3, background: INK }} />
        {p.companies.map((c, i) => (
          <div key={c.company + c.city} style={{ display: 'flex', alignItems: 'center', padding: '17px 0', borderBottom: `1px solid ${RULE}` }}>
            <div style={{ width: 56, fontFamily: DISPLAY, fontWeight: 900, fontSize: 32, color: i === 0 ? BLUE : INK2 }}>{i + 1}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 34 }}>{c.company}</div>
              <div style={{ fontFamily: SANS, fontSize: 22, color: INK2 }}>{c.city} · {c.n} posting{c.n > 1 ? 's' : ''}</div>
            </div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 42, color: i === 0 ? BLUE : INK, fontVariantNumeric: 'tabular-nums' }}>{cur(c, c.monthly)}<span style={{ fontFamily: SANS, fontWeight: 400, fontSize: 22, color: INK2 }}>/mo</span></div>
          </div>
        ))}
        <Foot text={copy.source} n={3} />
      </AbsoluteFill>
    )
  if (slide === 4)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.03em' }}>Interns rent rooms</div>
        <div style={{ fontFamily: SANS, fontSize: 32, lineHeight: 1.35, color: INK2, marginTop: 16, maxWidth: 900 }}>{copy.rentNote}</div>
        <div style={{ marginTop: 34, height: 3, background: INK }} />
        {rows.map((r) => (
          <div key={r.city} style={{ display: 'flex', alignItems: 'baseline', padding: '22px 0', borderBottom: `1px solid ${RULE}` }}>
            <div style={{ flex: 1, fontFamily: DISPLAY, fontWeight: 800, fontSize: 38 }}>{r.city}</div>
            <div style={{ fontFamily: SANS, fontSize: 22, color: INK2, marginRight: 24 }}>{r.rent_n.toLocaleString('en-US')} rooms listed</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 52, color: ORANGE_TEXT }}>{cur(r, r.rent)}</div>
          </div>
        ))}
        <Foot text={copy.source} n={4} />
      </AbsoluteFill>
    )
  if (slide === 5)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.03em' }}>How we counted</div>
        <div style={{ marginTop: 34, height: 3, background: INK }} />
        {copy.method.map((m, i) => <div key={i} style={{ fontFamily: SANS, fontSize: 32, lineHeight: 1.35, color: INK, padding: '22px 0', borderBottom: `1px solid ${RULE}` }}>{m}</div>)}
        <Foot text={copy.source} n={5} />
      </AbsoluteFill>
    )
  return (
    <AbsoluteFill style={{ ...frame, background: '#12213F', color: '#F3F6FB' }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 80, lineHeight: 1.02, letterSpacing: '-0.03em' }}>{copy.closer}</div>
      <div style={{ fontFamily: SANS, fontSize: 36, lineHeight: 1.35, color: '#B3C0D4', marginTop: 30, maxWidth: 880 }}>{copy.closerSub}</div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 150 }}><div style={{ fontFamily: SANS, fontSize: 32, lineHeight: 1.35, color: '#B3C0D4', marginBottom: 22 }}>Browse rooms and apartments by price, transit and commute. Free to use.</div><div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 64 }}>rentcloser.com</div></div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, fontFamily: SANS, fontSize: 19, color: '#B3C0D4', display: 'flex' }}><div style={{ flex: 1 }}>Rent: RentCloser listings, Dec 2026. Private rooms in shared homes seen in the last 7 days.</div><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: '#F3F6FB' }}>6/6</div></div>
    </AbsoluteFill>
  )
}

const ease = Easing.bezier(0.16, 1, 0.3, 1)
export const RankReel: React.FC<RankProps> = (p) => {
  useFonts()
  const t = useCurrentFrame() / useVideoConfig().fps
  const vo = p.vo!
  const at = (id: string) => vo.lines.find((l) => l.id === id)?.start ?? 999
  const max = Math.max(...p.rows.map((r) => r.pay))
  const line = vo.lines.find((l, i) => t >= l.start - 0.05 && t < (vo.lines[i + 1]?.start ?? 999))
  // rows revealed bottom rank first; each row's VO id is "r<index>"
  return (
    <AbsoluteFill style={{ background: PAPER, color: INK }}>
      <Audio src={staticFile(`${p.slug}/mix.wav`)} />
      <div style={{ position: 'absolute', top: 236, left: 72, right: 120 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 1.0, whiteSpace: 'pre-line', letterSpacing: '-0.035em' }}>{p.copy.hookA}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 70, lineHeight: 1.0, whiteSpace: 'pre-line', letterSpacing: '-0.035em', color: BLUE, marginTop: 10 }}>{p.copy.hookB}</div>
      </div>
      <div style={{ position: 'absolute', top: 560, left: 72, right: 72 }}><Legend /></div>
      {p.rows.map((r, i) => {
        const k = interpolate(t, [at('r' + i), at('r' + i) + 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
        const top = 630 + i * (600 / p.rows.length)
        const win = i === 0 && t >= at('r0')
        return (
          <div key={r.city} style={{ position: 'absolute', left: 72, right: 72, top, opacity: interpolate(k, [0, 0.2], [0.18, 1], { extrapolateRight: 'clamp' }) }}>
            <div style={{ display: 'flex', alignItems: 'baseline', fontFamily: DISPLAY }}>
              <div style={{ fontWeight: 900, fontSize: 40, width: 54, color: win ? BLUE : INK2 }}>{i + 1}</div>
              <div style={{ fontWeight: 800, fontSize: 42, flex: 1 }}>{r.city} <span style={{ fontFamily: SANS, fontWeight: 400, fontSize: 22, color: INK2 }}>{r.n} postings</span></div>
              <div style={{ fontWeight: 900, fontSize: win ? 60 : 48, color: win ? BLUE : INK, fontVariantNumeric: 'tabular-nums' }}>{k > 0 ? cur(r, r.left * k) : ''}</div>
            </div>
            <div style={{ marginTop: 8 }}><Bar r={r} w={936 * (r.pay / max)} max={r.pay} h={40} p={Math.max(k, interpolate(t, [1.0 + i * 0.08, 1.7 + i * 0.08], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease }))} /></div>
          </div>
        )
      })}
      {line && line.id === 'hook' ? null : line && (
        <div style={{ position: 'absolute', left: 72, right: 120, top: 1250, fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.25 }}>
          {line.text.split(/\s+/).map((w, k) => <span key={k} style={{ opacity: line.words[k] ? (t >= line.words[k].start ? 1 : 0.28) : 1 }}>{w} </span>)}
        </div>
      )}
      <div style={{ position: 'absolute', left: 72, right: 120, top: 1462, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: INK2 }}>{p.copy.source}</div>
      {(p.copy as any).ff && t < 1.0 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [0.8, 1.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(t, [0.8, 1.0], [0, -420], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) })}px) scale(${interpolate(t, [0.8, 1.0], [1, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
          <FirstFrame f={(p.copy as any).ff} tall t={t} />
          <div style={{ position: 'absolute', left: 72, right: 120, top: 1500, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: '#C9C2B6' }}>{p.copy.source}</div>
        </AbsoluteFill>
      )}
      {!(p.copy as any).ff && (p.copy as any).hero && t < at('r3') && (
        <AbsoluteFill style={{ opacity: interpolate(t, [at('r3') - 0.3, at('r3')], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
          <HeroCard h={(p.copy as any).hero} tall />
          {line && <div style={{ position: 'absolute', left: 72, right: 120, top: 1330, fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.25 }}>{line.text.split(/\s+/).map((w, k) => <span key={k} style={{ opacity: line.words[k] ? (t >= line.words[k].start ? 1 : 0.28) : 1 }}>{w} </span>)}</div>}
          <div style={{ position: 'absolute', left: 72, right: 120, top: 1462, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: INK2 }}>{p.copy.source}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  )
}
