// "What a <job> keeps each month after taxes and rent": one data model drives the carousel stills and the reel.
import React from 'react'
import { FirstFrame } from './First'
import { AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'

export const INK = '#1C1C1C'
export const INK2 = '#5E5E5E'
export const RULE = '#DCDAD5'
export const PAPER = '#FBFAF7'
export const BLUE = '#1E63E0'
export const ORANGE = '#F7941D'
export const ORANGE_TEXT = '#9E5F13'
export const TAX = ['#3A3A3A', '#7D7D7D', '#B9B9B9']
export const DISPLAY = "'RentCloser Sans', system-ui, sans-serif"
export const SANS = "'Atkinson Hyperlegible Next', system-ui, sans-serif"

let fontsHandle: number | null = null
export function useFonts() {
  if (fontsHandle !== null || typeof document === 'undefined') return
  const h = (fontsHandle = delayRender('fonts'))
  const faces = [
    ...(['Regular', 'SemiBold', 'Bold', 'ExtraBold', 'Black'] as const).map((w, i) => new FontFace('RentCloser Sans', `url(${staticFile(`fonts/RentCloserSans-${w}.ttf`)})`, { weight: String([400, 600, 700, 800, 900][i]) })),
    new FontFace('Atkinson Hyperlegible Next', `url(${staticFile('fonts/AtkinsonHyperlegibleNext-wght.ttf')})`, { weight: '200 800' }),
  ]
  Promise.all(faces.map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => continueRender(h), () => continueRender(h))
}

export interface City {
  city: string
  metro: string
  wage: number
  monthly: { gross: number; federal: number; payroll: number; state: number; rent: number; take_home: number; left: number; rent_pct_of_take_home: number }
  short: { payroll: string; state: string }
  rent_detail: { n: number }
}
export interface Copy {
  job: string
  jobPlural: string
  cur: string
  curNote: string
  hookA: string
  hookB: string
  slide1: string
  slide1Sub: string
  source: string
  buys: { big: string; line: string }[]
  closer: string
  closerSub: string
  stateVerb: string
}
export interface Props { cities: City[]; copy: Copy; diff: number; winner: string; slide?: number; vo?: { total: number; lines: { id: string; text: string; start: number; end: number; words: { start: number; end: number; text: string }[] }[] } }

export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
let RENT_LABEL = 'Rent, median 1-bed'
const segs = (c: City) => [
  { key: 'federal', label: 'Federal tax', v: c.monthly.federal, col: TAX[0] },
  { key: 'payroll', label: c.short.payroll, v: c.monthly.payroll, col: TAX[1] },
  { key: 'state', label: c.short.state, v: c.monthly.state, col: TAX[2] },
  { key: 'rent', label: RENT_LABEL, v: c.monthly.rent, col: ORANGE },
  { key: 'left', label: 'Left over', v: c.monthly.left, col: BLUE },
]

/** Horizontal stacked bar with a 3px paper gap between segments and labels under it. */
const HBar: React.FC<{ c: City; width: number; max: number; labels?: boolean }> = ({ c, width, max, labels = true }) => {
  const s = segs(c)
  const scale = width / max
  let x = 0
  return (
    <div style={{ position: 'relative', width, height: labels ? 210 : 64 }}>
      {s.map((g, i) => {
        const w = g.v * scale
        const el = <div key={g.key} style={{ position: 'absolute', left: x, top: 0, height: 64, width: Math.max(2, w - 3), background: g.col, borderRadius: i === 0 ? '6px 0 0 6px' : i === s.length - 1 ? '0 6px 6px 0' : 0 }} />
        x += w
        return el
      })}
    </div>
  )
}

const Ledger: React.FC<{ c: City; cur: string }> = ({ c, cur }) => {
  const rows = [{ label: 'Gross pay', v: c.monthly.gross, col: 'transparent', sign: '' }, ...segs(c).map((g) => ({ label: g.label, v: g.v, col: g.col, sign: g.key === 'left' ? '=' : '−' }))]
  return (
    <div style={{ fontFamily: SANS, fontSize: 31, color: INK }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '13px 0', borderTop: i === rows.length - 1 ? `3px solid ${INK}` : i ? `1px solid ${RULE}` : 'none', fontWeight: i === rows.length - 1 ? 800 : 500 }}>
          <span style={{ width: 22, height: 22, borderRadius: 5, background: r.col, marginRight: 18, flex: 'none' }} />
          <span style={{ flex: 1 }}>{r.label}</span>
          <span style={{ fontFamily: DISPLAY, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: i === rows.length - 1 ? BLUE : INK }}>{r.sign} {money(r.v)}</span>
        </div>
      ))}
    </div>
  )
}

const Foot: React.FC<{ copy: Copy; n: number; total: number }> = ({ copy, n, total }) => (
  <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, display: 'flex', alignItems: 'flex-end', gap: 30, fontFamily: SANS, fontSize: 19, lineHeight: 1.35, color: INK2 }}>
    <div style={{ flex: 1 }}>{copy.source}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: INK, whiteSpace: 'nowrap' }}>RentCloser · {n}/{total}</div>
  </div>
)

const Rule: React.FC = () => <div style={{ height: 3, background: INK, width: '100%' }} />

export const Slide: React.FC<Props> = (p) => {
  useFonts()
  const { cities, copy, slide = 1 } = p
  RENT_LABEL = (copy as any).rentLabel ?? 'Rent, median 1-bed'
  const total = 6
  const max = Math.max(...cities.map((c) => c.monthly.gross))
  const win = cities.find((c) => c.city === p.winner)!
  const lose = cities.find((c) => c.city !== p.winner)!
  const frame: React.CSSProperties = { background: PAPER, color: INK, padding: '84px 80px' }
  const jobLine = (c: City) => `${copy.job} · ${c.metro}`
  const hero = (copy as any).hero as Hero | undefined
  const ffs = (copy as any).ff
  if (slide === 1 && ffs)
    return (<AbsoluteFill><FirstFrame f={ffs} tall={false} t={1} /><div style={{ position: 'absolute', left: 80, right: 80, bottom: 40, fontFamily: SANS, fontSize: 19, lineHeight: 1.35, color: '#C9C2B6', display: 'flex', gap: 30, alignItems: 'flex-end' }}><div style={{ flex: 1 }}>{copy.source}</div><div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: '#FFFFFF' }}>RentCloser · 1/6</div></div></AbsoluteFill>)
  if (slide === 1 && hero)
    return (<AbsoluteFill><HeroCard h={hero} tall={false} /><Foot copy={copy} n={1} total={total} /></AbsoluteFill>)
  if (slide === 1)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 44, letterSpacing: '-0.01em' }}>{copy.slide1Sub}</div>
        <div style={{ marginTop: 40 }}><Rule /></div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.035em', marginTop: 60 }}>Same job.</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.035em', color: BLUE, marginTop: 10 }}>{money(p.diff)}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 132, lineHeight: 0.98, letterSpacing: '-0.035em' }}>a month apart.</div>
        <div style={{ fontFamily: SANS, fontSize: 38, lineHeight: 1.3, color: INK2, marginTop: 44, maxWidth: 860 }}>{copy.slide1}</div>
        <div style={{ position: 'absolute', left: 80, right: 80, bottom: 170 }}>
          {cities.map((c) => (
            <div key={c.city} style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 22 }}>
              <div style={{ width: 230, fontFamily: DISPLAY, fontWeight: 800, fontSize: 34 }}>{c.city}</div>
              <HBar c={c} width={(920 - 254) * (c.monthly.gross / max)} max={c.monthly.gross} labels={false} />
            </div>
          ))}
        </div>
        <Foot copy={copy} n={1} total={total} />
      </AbsoluteFill>
    )
  if (slide === 2 || slide === 3) {
    const c = cities[slide - 2]
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: SANS, fontSize: 30, color: INK2 }}>{jobLine(c)}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, letterSpacing: '-0.03em', marginTop: 6 }}>{c.city}</div>
        <div style={{ marginTop: 26 }}><Rule /></div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 196, lineHeight: 1, letterSpacing: '-0.045em', color: BLUE, marginTop: 40, fontVariantNumeric: 'tabular-nums' }}>{money(c.monthly.left)}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 40, marginTop: 8 }}>left each month after taxes & rent{copy.curNote}</div>
        <div style={{ marginTop: 44 }}><HBar c={c} width={920 * (c.monthly.gross / max)} max={c.monthly.gross} labels={false} /></div>
        <div style={{ marginTop: 34 }}><Ledger c={c} cur={copy.cur} /></div>
        <Foot copy={copy} n={slide} total={total} />
      </AbsoluteFill>
    )
  }
  if (slide === 4) {
    const H = 640
    return (
      <AbsoluteFill style={frame}>
        {(copy as any).logo && <div style={{ position: 'absolute', right: 80, top: 92 }}><Logo src={(copy as any).logo} size={56} /></div>}
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 76, lineHeight: 1.02, letterSpacing: '-0.03em', maxWidth: 820 }}>Where each paycheck goes</div>
        <div style={{ fontFamily: SANS, fontSize: 32, color: INK2, marginTop: 14 }}>Monthly, to scale. Same {(copy as any).jobLower ?? copy.job.toLowerCase()} job.</div>
        <div style={{ display: 'flex', gap: 90, marginTop: 50, alignItems: 'flex-end', height: H + 150 }}>
          {cities.map((c) => {
            const sc = H / max
            return (
              <div key={c.city} style={{ width: 380 }}>
                <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: BLUE, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{money(c.monthly.left)}</div>
                <div style={{ fontFamily: SANS, fontSize: 26, color: INK2, marginBottom: 18 }}>left of {money(c.monthly.gross)}</div>
                <div style={{ display: 'flex', flexDirection: 'column-reverse', width: 180 }}>
                  {[...segs(c)].reverse().map((g, i, a) => (
                    <div key={g.key} style={{ height: Math.max(3, g.v * sc - 3), marginTop: 3, background: g.col, borderRadius: i === 0 ? '0 0 6px 6px' : i === a.length - 1 ? '6px 6px 0 0' : 0, position: 'relative' }}>
                      {g.v * sc > 34 && <div style={{ position: 'absolute', left: 200, top: '50%', transform: 'translateY(-50%)', whiteSpace: 'nowrap', fontFamily: SANS, fontSize: 23, color: INK }}>{g.key === 'left' ? '' : `${money(g.v)}`}</div>}
                    </div>
                  ))}
                </div>
                <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 38, marginTop: 18 }}>{c.city}</div>
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 28px', marginTop: 26, fontFamily: SANS, fontSize: 23, color: INK }}>
          {segs(cities[0]).map((g) => (
            <span key={g.key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ width: 18, height: 18, borderRadius: 4, background: g.col }} />{g.key === 'state' ? (copy.cur === 'USD' ? 'State tax + premiums' : 'Provincial tax') : g.key === 'payroll' ? cities[0].short.payroll : g.label}</span>
          ))}
        </div>
        <Foot copy={copy} n={4} total={total} />
      </AbsoluteFill>
    )
  }
  if (slide === 5)
    return (
      <AbsoluteFill style={frame}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 76, lineHeight: 1.02, letterSpacing: '-0.03em' }}>What {money(p.diff)} a month buys</div>
        <div style={{ marginTop: 34 }}><Rule /></div>
        {copy.buys.map((b, i) => (
          <div key={i} style={{ padding: '38px 0', borderBottom: `1px solid ${RULE}` }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 104, letterSpacing: '-0.04em', lineHeight: 1, color: i === 0 ? BLUE : INK }}>{b.big}</div>
            <div style={{ fontFamily: SANS, fontSize: 34, lineHeight: 1.3, color: INK2, marginTop: 12, maxWidth: 880 }}>{b.line}</div>
          </div>
        ))}
        <Foot copy={copy} n={5} total={total} />
      </AbsoluteFill>
    )
  return (
    <AbsoluteFill style={{ ...frame, background: '#12213F', color: '#F3F6FB' }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 80, lineHeight: 1.02, letterSpacing: '-0.03em' }}>{copy.closer}</div>
      <div style={{ fontFamily: SANS, fontSize: 36, lineHeight: 1.35, color: '#B3C0D4', marginTop: 30, maxWidth: 880 }}>{copy.closerSub}</div>
      <div style={{ display: 'flex', gap: 40, marginTop: 70 }}>
        {cities.map((c) => (
          <div key={c.city} style={{ flex: 1, borderTop: '3px solid #F3F6FB', paddingTop: 22 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 36 }}>{c.city}</div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 92, letterSpacing: '-0.04em', color: '#FF9F3A', marginTop: 6 }}>{money(c.monthly.rent)}</div>
            <div style={{ fontFamily: SANS, fontSize: 26, color: '#B3C0D4', marginTop: 4 }}>{(copy as any).rentUnit ?? 'median 1-bed'}, {c.rent_detail.n.toLocaleString('en-US')} listings this week</div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 150 }}><div style={{ fontFamily: SANS, fontSize: 32, lineHeight: 1.35, color: '#B3C0D4', marginBottom: 22 }}>Browse every listing by price, transit and commute. Free to use.</div><div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, letterSpacing: '-0.02em' }}>rentcloser.com</div></div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 56, fontFamily: SANS, fontSize: 19, color: '#B3C0D4', display: 'flex' }}>
        <div style={{ flex: 1 }}>{(copy as any).rentFoot ?? 'Rent: RentCloser listings, Dec 2026. Whole 1-bed apartments seen in the last 7 days, city proper.'}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 24, color: '#F3F6FB' }}>6/6</div>
      </div>
    </AbsoluteFill>
  )
}


// ---------------- Offer-letter hero (named-company pieces) ----------------
export interface Hero { label?: string; logo?: string; kicker: string; a: { city: string; pay: string }; b: { city: string; pay: string }; big: string; big2: string }
const Logo: React.FC<{ src?: string; size: number }> = ({ src, size }) => (src ? <img src={staticFile(`logos/${src}.svg`)} style={{ width: size, height: size, opacity: 0.9 }} /> : null)
const Offer: React.FC<{ city: string; pay: string; logo?: string; strike?: boolean; w: number; label?: string }> = ({ city, pay, logo, strike, w, label = 'Base salary' }) => (
  <div style={{ width: w, background: '#FFFFFF', border: `2px solid ${RULE}`, borderRadius: 14, padding: '26px 28px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: SANS, fontSize: 20, letterSpacing: '0.14em', color: INK2 }}><Logo src={logo} size={30} />OFFER LETTER</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, marginTop: 16 }}>{city}</div>
    <div style={{ fontFamily: SANS, fontSize: 22, color: INK2, marginTop: 14 }}>{label}</div>
    <div style={{ position: 'relative', display: 'inline-block', fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>{pay}
      {strike && <div style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7, background: ORANGE, transform: 'rotate(-4deg)', borderRadius: 4 }} />}</div>
    <div style={{ marginTop: 14, height: 8, width: '70%', background: '#ECEAE5', borderRadius: 4 }} /><div style={{ marginTop: 8, height: 8, width: '50%', background: '#ECEAE5', borderRadius: 4 }} />
  </div>
)
export const HeroCard: React.FC<{ h: Hero; tall: boolean; k?: number }> = ({ h, tall, k = 1 }) => (
  <AbsoluteFill style={{ background: PAPER, color: INK, padding: tall ? '236px 72px 0' : '84px 80px' }}>
    <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: tall ? 40 : 38 }}>{h.kicker}</div>
    <div style={{ display: 'flex', gap: 28, marginTop: 28, transform: `translateY(${(1 - k) * 30}px)` }}>
      <Offer label={h.label} city={h.a.city} pay={h.a.pay} logo={h.logo} w={tall ? 454 : 446} />
      <Offer label={h.label} city={h.b.city} pay={h.b.pay} logo={h.logo} strike w={tall ? 454 : 446} />
    </div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: tall ? 104 : 98, lineHeight: 0.96, letterSpacing: '-0.04em', marginTop: tall ? 64 : 52, whiteSpace: 'pre-line' }}>{h.big}</div>
    <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: tall ? 150 : 132, lineHeight: 0.95, letterSpacing: '-0.05em', color: BLUE, marginTop: 8, whiteSpace: 'pre-line' }}>{h.big2}</div>
  </AbsoluteFill>
)

// ---------------- Reel ----------------
const ease = Easing.bezier(0.16, 1, 0.3, 1)
const STEPS = ['gross', 'federal', 'payroll', 'state', 'rent', 'left'] as const

export const Reel: React.FC<Props> = (p) => {
  useFonts()
  const f = useCurrentFrame()
  const { fps } = useVideoConfig()
  const t = f / fps
  const vo = p.vo!
  const at = (id: string) => vo.lines.find((l) => l.id === id)?.start ?? 0
  // progress of each step, 0..1, starting when its VO line starts
  const prog = (id: string, dur = 0.7) => interpolate(t, [at(id), at(id) + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
  const max = Math.max(...p.cities.map((c) => c.monthly.gross))
  const BAR_H = 495
  const BASE = 1310
  const sc = BAR_H / max
  const reveal = prog('left', 0.8)
  const winIdx = p.cities.findIndex((c) => c.city === p.winner)
  const line = vo.lines.find((l) => t >= l.start - 0.05 && t < (vo.lines[vo.lines.indexOf(l) + 1]?.start ?? 999))
  return (
    <AbsoluteFill style={{ background: PAPER, color: INK }}>
      <Audio src={staticFile(`${(p as any).slug}/mix.wav`)} />
      {/* Hook block, on screen from frame 0 */}
      <div style={{ position: 'absolute', top: 236, left: 72, right: 120 }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: 74, lineHeight: 1.0, whiteSpace: 'pre-line', letterSpacing: '-0.035em' }}>{p.copy.hookA}</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 900, lineHeight: 1.0, letterSpacing: '-0.035em', whiteSpace: 'pre-line', color: BLUE, marginTop: 10, fontSize: 74 }}>{p.copy.hookB}</div>
      </div>
      {/* Split screen */}
      {p.cities.map((c, i) => {
        const x = 72 + i * 450
        const gross = interpolate(t, [(p.copy as any).ff ? 1.0 : 0.2, (p.copy as any).ff ? 1.7 : 1.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease })
        const cuts = { federal: prog('federal'), payroll: prog('payroll'), state: prog('state'), rent: prog('rent', 0.9) }
        const remaining = c.monthly.gross * gross - c.monthly.federal * cuts.federal - c.monthly.payroll * cuts.payroll - c.monthly.state * cuts.state - c.monthly.rent * cuts.rent
        const isWin = i === winIdx
        const s = segs(c)
        const full = c.monthly.gross * sc
        const top0 = BASE - full
        let y = top0
        const step = STEPS.findLast((k) => t >= at(k)) ?? 'gross'
        return (
          <div key={c.city}>
            <div style={{ position: 'absolute', left: x, top: 588, width: 430 }}>
              <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 46, color: INK }}>{c.city}</div>
              <div style={{ fontFamily: DISPLAY, fontWeight: 900, fontSize: interpolate(reveal, [0, 1], [96, isWin ? 118 : 96]), lineHeight: 1.05, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: t >= at('left') ? (isWin ? BLUE : INK2) : INK }}>{money(Math.max(0, remaining))}</div>
              <div style={{ fontFamily: SANS, fontSize: 28, color: INK2, marginTop: 2 }}>{t < at('federal') ? 'paid a month, before tax' : t < at('left') ? 'still yours' : 'left each month'}</div>
            </div>
            <div style={{ position: 'absolute', left: x, top: top0, width: 200, height: full, transformOrigin: 'bottom', }}>
              {s.map((g) => {
                const top = y - top0
                y += g.v * sc
                const cut = g.key === 'left' ? 0 : ((cuts as any)[g.key] as number)
                const colour = g.key === 'left' || cut === 0 ? BLUE : g.col
                return <div key={g.key} style={{ position: 'absolute', left: cut * 34, top: top + (cut > 0 ? 3 : 0) - (cut > 0 ? 0 : 1), width: 200 - cut * 68, height: Math.max(2, g.v * sc - (cut > 0 ? 6 : -1)), background: colour, borderRadius: cut > 0 ? 6 : g.key === 'left' ? '0 0 6px 6px' : g.key === 'federal' ? '6px 6px 0 0' : 0 }} />
              })}
            </div>
            {/* segment labels to the right of each bar for the step being explained */}
            {s.map((g, k) => {
              if (g.key === 'left') return null
              const show = interpolate(t, [at(g.key), at(g.key) + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
              const segTop = top0 + s.slice(0, k).reduce((a, b) => a + b.v * sc, 0)
              const fade = step === g.key || (g.key === 'rent' && step === 'left') ? 1 : 0.0
              if (!show) return null
              return (
                <div key={g.key} style={{ position: 'absolute', left: x + 212, top: segTop + (g.v * sc) / 2 - 22, fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, color: g.key === 'rent' ? ORANGE_TEXT : INK, opacity: show * fade, whiteSpace: 'nowrap' }}>−{money(g.v)}</div>
              )
            })}
          </div>
        )
      })}
      {/* Winner badge */}
      <div style={{ position: 'absolute', left: 72, right: 120, top: 1330, opacity: reveal, transform: `translateY(${(1 - reveal) * 20}px)`, fontFamily: DISPLAY, fontWeight: 900, fontSize: 50, letterSpacing: '-0.02em', color: INK }}>
        {p.winner} keeps <span style={{ color: BLUE }}>{money(p.diff)}</span> more a month
      </div>
      {/* Caption (line-level, word highlight) */}
      {line && t < at('left') && (
        <div style={{ position: 'absolute', left: 72, right: 120, top: 1330, fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: INK }}>
          {line.text.split(/\s+/).map((w, k) => {
            const wd = line.words[k]
            const on = wd ? t >= wd.start : true
            return <span key={k} style={{ opacity: on ? 1 : 0.28 }}>{w} </span>
          })}
        </div>
      )}
      <div style={{ position: 'absolute', left: 72, right: 120, top: 1462, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: INK2, opacity: 0.95 }}>{p.copy.source}</div>
      {(p.copy as any).logo && !(p.copy as any).hero && <div style={{ position: 'absolute', right: 72, top: 600 }}><Logo src={(p.copy as any).logo} size={44} /></div>}
      {(p.copy as any).ff && t < 1.0 && (
        <AbsoluteFill style={{ opacity: interpolate(t, [0.8, 1.0], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `translateY(${interpolate(t, [0.8, 1.0], [0, -420], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) })}px) scale(${interpolate(t, [0.8, 1.0], [1, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})` }}>
          <FirstFrame f={(p.copy as any).ff} tall t={t} />
          <div style={{ position: 'absolute', left: 72, right: 120, top: 1500, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: '#C9C2B6' }}>{p.copy.source}</div>
        </AbsoluteFill>
      )}
      {!(p.copy as any).ff && (p.copy as any).hero && t < at('gross') && (
        <AbsoluteFill style={{ opacity: interpolate(t, [at('gross') - 0.3, at('gross')], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
          <HeroCard h={(p.copy as any).hero} tall k={interpolate(t, [0, 0.4], [1, 1])} />
          {line && <div style={{ position: 'absolute', left: 72, right: 120, top: 1330, fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.25, color: INK }}>{line.text.split(/\s+/).map((w, k) => <span key={k} style={{ opacity: line.words[k] ? (t >= line.words[k].start ? 1 : 0.28) : 1 }}>{w} </span>)}</div>}
          <div style={{ position: 'absolute', left: 72, right: 120, top: 1462, fontFamily: SANS, fontSize: 20, lineHeight: 1.3, color: INK2 }}>{p.copy.source}</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  )
}
