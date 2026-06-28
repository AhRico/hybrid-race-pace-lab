// Shared calc utilities — ported from hybrid-race-pace-lab.jsx

export const pad = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0')

export const fmtTime = (s) => {
  if (!s || s <= 0) return '--'
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sc = Math.floor(s % 60)
  return h > 0 ? `${h}h${pad(m)}m${pad(sc)}s` : `${pad(m)}m${pad(sc)}s`
}

export const fmtMmSs = (s) => `${pad(s / 60)}:${pad(s % 60)}`

export const parseMmSs = (str) => {
  const p = String(str).split(':')
  if (p.length === 2) { const m = parseInt(p[0]) || 0, sc = parseInt(p[1]) || 0; return m * 60 + sc }
  return parseInt(str) || 0
}

export const paceToKmh = (p) => {
  const parts = String(p).split(':')
  if (parts.length !== 2) return null
  const m = parseFloat(parts[0]), s = parseFloat(parts[1])
  if (isNaN(m) || isNaN(s) || m + s / 60 <= 0) return null
  return 60 / (m + s / 60)
}

export const kmhToPace = (kmh) => {
  if (!kmh || kmh <= 0) return '--:--'
  const t = 3600 / kmh
  return `${Math.floor(t / 60)}:${pad(t % 60)}`
}

export const splitTime = (kmh, dist) => (!kmh || kmh <= 0) ? '--' : fmtTime((dist / kmh) * 3600)

export const STATIONS = [
  { id: 'skierg',   name: 'SkiErg',            icon: '🎿', dist: '1 000 m',
    weights: { mRx: '—', fRx: '—', mSc: '—', fSc: '—', mxRx: '—', mxSc: '—' },
    defaultTime: { mRx: 270, fRx: 300, mSc: 300, fSc: 275, mxRx: 285, mxSc: 288 },
    tip: 'Ergomètre ski 1 000 m. Pas de charge.' },
  { id: 'sledpush', name: 'Sled Push',          icon: '🏋️', dist: '50 m',
    weights: { mRx: '202 kg', fRx: '152 kg', mSc: '152 kg', fSc: '102 kg', mxRx: '202 kg', mxSc: '152 kg' },
    defaultTime: { mRx: 260, fRx: 225, mSc: 225, fSc: 200, mxRx: 250, mxSc: 218 },
    tip: 'Pousser le traîneau 50 m.' },
  { id: 'sledpull', name: 'Sled Pull',          icon: '💪', dist: '50 m',
    weights: { mRx: '153 kg', fRx: '152 kg', mSc: '152 kg', fSc: '78 kg', mxRx: '153 kg', mxSc: '152 kg' },
    defaultTime: { mRx: 215, fRx: 210, mSc: 210, fSc: 175, mxRx: 214, mxSc: 205 },
    tip: 'Tirer le traîneau à la corde 50 m.' },
  { id: 'burpee',   name: 'Burpee Broad Jumps', icon: '🏃', dist: '80 m',
    weights: { mRx: '—', fRx: '—', mSc: '—', fSc: '—', mxRx: '—', mxSc: '—' },
    defaultTime: { mRx: 240, fRx: 220, mSc: 220, fSc: 190, mxRx: 230, mxSc: 205 },
    tip: 'Burpees avec saut en longueur sur 80 m.' },
  { id: 'rowing',   name: 'Rowing',             icon: '🚣', dist: '1 000 m',
    weights: { mRx: '—', fRx: '—', mSc: '—', fSc: '—', mxRx: '—', mxSc: '—' },
    defaultTime: { mRx: 270, fRx: 290, mSc: 290, fSc: 268, mxRx: 280, mxSc: 279 },
    tip: 'Ergomètre à rames 1 000 m.' },
  { id: 'farmer',   name: 'Farmer Carry',       icon: '🧳', dist: '200 m',
    weights: { mRx: '2 × 32 kg', fRx: '2 × 24 kg', mSc: '2 × 24 kg', fSc: '2 × 16 kg', mxRx: '2 × 32 kg', mxSc: '2 × 24 kg' },
    defaultTime: { mRx: 195, fRx: 175, mSc: 175, fSc: 155, mxRx: 190, mxSc: 170 },
    tip: 'Farmer Carry 200 m kettlebells.' },
  { id: 'sandbag',  name: 'Sandbag Lunges',     icon: '⚡', dist: '100 m',
    weights: { mRx: '30 kg', fRx: '20 kg', mSc: '20 kg', fSc: '10 kg', mxRx: '30 kg', mxSc: '20 kg' },
    defaultTime: { mRx: 290, fRx: 255, mSc: 255, fSc: 225, mxRx: 280, mxSc: 248 },
    tip: 'Fentes avec sac de sable 100 m.' },
  { id: 'wallball', name: 'Wall Balls',         icon: '🏀', dist: '100 reps',
    weights: { mRx: '9 kg', fRx: '6 kg', mSc: '6 kg', fSc: '4 kg', mxRx: '9 kg', mxSc: '6 kg' },
    defaultTime: { mRx: 255, fRx: 230, mSc: 230, fSc: 205, mxRx: 248, mxSc: 222 },
    tip: '100 lancers medball.' },
]

export const ST_COLORS = ['#4DA6FF','#00E5A0','#FFB84D','#FF5C6A','#C084FC','#F472B6','#34D399','#FBBF24']

export const CATS = {
  mRx: 'Homme RX (Pro)', fRx: 'Femme RX (Pro)',
  mSc: 'Homme Scaled (Open)', fSc: 'Femme Scaled (Open)',
  mxRx: 'Mixte RX (Pro)', mxSc: 'Mixte Scaled (Open)',
}

export const PRESETS = {
  debutant:     { label: '🟢 Débutant (~1h45)',     pace: '6:30', fat: 1.18, cat: 'fSc', trans: 30,
    times: { skierg:330, sledpush:310, sledpull:280, burpee:310, rowing:345, farmer:230, sandbag:340, wallball:310 } },
  intermediaire:{ label: '🟡 Intermédiaire (~1h20)', pace: '5:15', fat: 1.10, cat: 'mSc', trans: 20,
    times: { skierg:270, sledpush:240, sledpull:210, burpee:245, rowing:280, farmer:180, sandbag:265, wallball:240 } },
  avance:       { label: '🔵 Avancé (~1h10)',        pace: '4:40', fat: 1.07, cat: 'mRx', trans: 15,
    times: { skierg:245, sledpush:205, sledpull:185, burpee:215, rowing:250, farmer:160, sandbag:240, wallball:210 } },
  sub1h:        { label: '🏁 Sub 1h (Élite)',        pace: '3:50', fat: 1.04, cat: 'mRx', trans: 10,
    times: { skierg:210, sledpush:165, sledpull:150, burpee:180, rowing:215, farmer:135, sandbag:200, wallball:175 } },
}

export function buildPaceOptions() {
  const opts = []
  for (let s = 210; s <= 480; s += 15) {
    const m = Math.floor(s / 60), sc = s % 60
    opts.push(`${m}:${sc.toString().padStart(2, '0')}`)
  }
  return opts
}

export function exportPDF(title, rows) {
  const w = window.open('', '_blank')
  if (!w) return
  const rowsHtml = rows.map(([sec, data]) => {
    const ths = Object.keys(data[0]).map(k => `<th>${k}</th>`).join('')
    const trs = data.map(r => `<tr>${Object.values(r).map(v => `<td>${v}</td>`).join('')}</tr>`).join('')
    return `<h2>${sec}</h2><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`
  }).join('')
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Arial,sans-serif;padding:28px;color:#111;max-width:720px;margin:0 auto}
h1{font-size:19px;border-bottom:2px solid #00b880;padding-bottom:6px}
h2{font-size:13px;color:#444;margin:18px 0 6px}
table{width:100%;border-collapse:collapse;margin:8px 0}
th{background:#f0f2f0;padding:6px 10px;text-align:left;font-size:11px;text-transform:uppercase}
td{padding:6px 10px;border-bottom:1px solid #eee;font-size:12px}
.foot{margin-top:32px;font-size:10px;color:#999;border-top:1px solid #eee;padding-top:10px}
@media print{body{padding:12px}}</style></head><body>
<h1>⚡ Hybrid Race Pace Lab — ${title}</h1>
<p style="color:#666;font-size:11px">Généré le ${new Date().toLocaleDateString('fr-FR')}</p>
${rowsHtml}
<div class="foot">Hybrid Race Pace Lab — Outil open source non affilié à une organisation officielle</div>
</body></html>`)
  w.document.close()
  setTimeout(() => w.print(), 500)
}

export function getCsrfToken() {
  return document.querySelector('meta[name="csrf-token"]')?.content ?? ''
}

export async function saveSimulation(type, config, result) {
  try {
    await fetch('/simulations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
      body: JSON.stringify({ type, config, result }),
    })
  } catch { /* silent */ }
}
