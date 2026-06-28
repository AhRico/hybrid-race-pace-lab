import { Controller } from '@hotwired/stimulus'
import { paceToKmh, kmhToPace, fmtTime, fmtMmSs, parseMmSs, buildPaceOptions,
         STATIONS, CATS, PRESETS, ST_COLORS, exportPDF, saveSimulation } from './utils.js'

export default class extends Controller {
  static targets = [
    'cat', 'format', 'paceSelect', 'paceInput', 'transition',
    'fatigue', 'fatigueLabel',
    'donut', 'coachMsg', 'insight', 'shareBtn',
    'stationsToggle', 'stationsPanel', 'stationsSummary', 'stationsGrid',
  ]
  static values = { saveUrl: String, loggedIn: Boolean }

  connect() {
    this._pace = '5:30'
    this._cat = 'fSc'
    this._stTimes = Object.fromEntries(STATIONS.map(s => [s.id, s.defaultTime?.fSc ?? 60]))
    this._stationsOpen = false
    this._fillPaceSelect()
    this.update()
  }

  _fillPaceSelect() {
    const opts = buildPaceOptions()
    this.paceSelectTarget.innerHTML = opts.map(p => `<option value="${p}">${p} /km</option>`).join('')
    this.paceSelectTarget.value = '5:30'
  }

  onPaceSelect(e) { this._pace = e.target.value; this.paceInputTarget.value = e.target.value; this.update() }
  onPaceInput(e)  { this._pace = e.target.value; this.update() }

  update() {
    const cat = this.catTarget.value
    const fatigue = parseFloat(this.fatigueTarget.value)
    const trans = parseMmSs(this.transitionTarget.value)

    // Auto-reset times when cat changes
    if (cat !== this._cat) {
      this._cat = cat
      this._stTimes = Object.fromEntries(STATIONS.map(s => [s.id, s.defaultTime?.[cat] ?? s.defaultTime?.fSc ?? 60]))
    }

    this.fatigueLabelTarget.textContent = `${fatigue.toFixed(2)} ×`

    const kmh = paceToKmh(this._pace) || 10.9
    const runTime = (3600 / kmh) * 8 * fatigue
    const stTime  = Object.values(this._stTimes).reduce((a, b) => a + b * fatigue, 0)
    const trTime  = trans * 8
    const total   = runTime + stTime + trTime

    const runPct = ((runTime / total) * 100).toFixed(0)
    const trPct  = ((trTime  / total) * 100).toFixed(0)

    this._renderDonut([
      { v: runTime, c: '#00E5A0', l: 'Course' },
      { v: stTime,  c: '#4DA6FF', l: 'Stations' },
      { v: trTime,  c: '#FFB84D', l: 'Transitions' },
    ], total)

    const totalMin = total / 60
    let coachMsg
    if (totalMin < 75)       coachMsg = '🔥 Niveau élite. Résultat très compétitif en catégorie RX.'
    else if (totalMin < 90)  coachMsg = '✅ Excellent résultat. Tu vises le top 10-15%.'
    else if (totalMin < 105) coachMsg = '🟡 Bon niveau intermédiaire. Progression possible.'
    else if (totalMin < 120) coachMsg = '🟢 Bon finish pour un format hybride.'
    else                     coachMsg = '🎯 Finish OK. Priorité : stations.'
    this.coachMsgTarget.textContent = coachMsg

    const worstStation = STATIONS.reduce((a, b) => this._stTimes[b.id] > this._stTimes[a.id] ? b : a)
    const force  = kmh >= 13 ? '🔥 Excellent profil coureur.' : kmh >= 11.5 ? '💪 Bon profil coureur.' : kmh >= 10 ? '⚠️ Profil équilibré.' : '🏃 Axe majeur : course à pied.'
    const risk   = fatigue > 1.15 ? 'Fatigue élevée — ralentissement probable fin de course.' : trTime > 150 ? 'Transitions lentes — gain facile.' : `Station ${worstStation.name} prioritaire.`
    const optim  = trTime > 150 ? 'Transitions à 10s = gros gain chrono.' : `Améliorer ${worstStation.name} de 20%.`

    this.insightTarget.innerHTML = [
      { emoji: '💪', label: 'Force',         text: force, c: '#00E5A0' },
      { emoji: '⚠️', label: 'Risque',         text: risk,  c: '#FFB84D' },
      { emoji: '🎯', label: 'Optimisation',   text: optim, c: '#4DA6FF' },
    ].map(i => `
      <div style="background:var(--surface2);border-radius:9px;padding:.625rem .875rem;border-left:3px solid ${i.c};font-size:12px;line-height:1.5;margin-bottom:6px">
        <span style="font-weight:700;color:${i.c};margin-right:6px">${i.emoji} ${i.label}</span>${i.text}
      </div>`).join('')

    this._renderStations(cat, fatigue)

    // Auto-save
    saveSimulation('hybrid', { pace: this._pace, cat, fatigue, trans, times: this._stTimes }, { total, runTime, stTime, trTime })
  }

  _renderDonut(segs, total) {
    const r = 42, cx = 60, cy = 60, circ = 2 * Math.PI * r
    const tot = segs.reduce((a, b) => a + b.v, 0) || 1
    let off = 0
    const circles = segs.map((seg, i) => {
      const pct = seg.v / tot, dash = pct * circ, o = off * circ - circ / 4
      off += pct
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${seg.c}" stroke-width="13" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-o}"/>`
    }).join('')
    this.donutTarget.innerHTML = `
      <svg width="130" height="130" viewBox="0 0 120 120">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="13"/>
        ${circles}
        <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${fmtTime(total)}</text>
        <text x="${cx}" y="${cy + 10}" text-anchor="middle" fill="var(--muted)" font-size="8">total estimé</text>
      </svg>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:6px;font-size:11px;flex-wrap:wrap">
        ${segs.map(s => `<span style="color:${s.c}">● ${s.l}: ${fmtTime(s.v)}</span>`).join('')}
      </div>`
  }

  _renderStations(cat, fatigue) {
    const refTimes = Object.fromEntries(STATIONS.map(s => [s.id, s.defaultTime?.[cat] ?? 200]))
    const diffColor = (id) => {
      const t = this._stTimes[id]
      if (t <= refTimes[id] * 0.9) return '#FF5C6A'
      if (t <= refTimes[id] * 1.05) return '#00E5A0'
      return '#4DA6FF'
    }

    // Summary chips
    this.stationsSummaryTarget.innerHTML = STATIONS.map(s => `
      <div style="display:flex;align-items:center;gap:5px;background:var(--surface2);border-radius:7px;padding:4px 9px;font-size:11px;border-left:3px solid ${diffColor(s.id)}">
        <span>${s.icon}</span>
        <span style="color:var(--muted)">${s.name}</span>
        <span style="font-weight:700;font-family:monospace">${fmtMmSs(this._stTimes[s.id])}</span>
      </div>`).join('')

    // Edit grid
    this.stationsGridTarget.innerHTML = STATIONS.map((s, i) => {
      const col = diffColor(s.id)
      const weight = s.weights?.[cat] ?? '—'
      const opts = []
      for (let t = 60; t <= 600; t += 15) opts.push(t)

      return `
        <div style="background:var(--surface2);padding:12px;border-radius:10px;border-left:3px solid ${col}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px">
            <div style="font-size:11px;color:var(--muted)">${s.icon} ${s.name}</div>
          </div>
          <div style="font-size:12px;margin-bottom:6px;color:${col};font-weight:600">⚖️ ${weight}</div>
          <select class="input" style="margin-bottom:4px" data-station-id="${s.id}" data-action="change->race-simulator#onStationSelect">
            ${opts.map(t => `<option value="${t}" ${t === this._stTimes[s.id] ? 'selected' : ''}>${fmtMmSs(t)}</option>`).join('')}
          </select>
          <input class="input" style="font-size:12px" value="${fmtMmSs(this._stTimes[s.id])}" placeholder="mm:ss"
                 data-station-id="${s.id}" data-action="change->race-simulator#onStationInput blur->race-simulator#onStationInput">
          <div style="font-size:11px;color:var(--muted);margin-top:2px">avec fatigue : ${fmtMmSs(Math.round(this._stTimes[s.id] * fatigue))}</div>
        </div>`
    }).join('')
  }

  onStationSelect(e) {
    const id = e.target.dataset.stationId
    const val = Number(e.target.value)
    this._stTimes[id] = val
    // sync the text input in the same card
    const card = e.target.closest('[data-station-id]') ?? e.target.parentElement
    const input = card.querySelector('input[data-station-id]')
    if (input) input.value = fmtMmSs(val)
    this.update()
  }

  onStationInput(e) {
    const id = e.target.dataset.stationId
    const val = parseMmSs(e.target.value)
    if (val > 0) { this._stTimes[id] = val; this.update() }
  }

  toggleStations() {
    this._stationsOpen = !this._stationsOpen
    this.stationsPanelTarget.style.display = this._stationsOpen ? '' : 'none'
    this.stationsToggleTarget.textContent = `✏️ Stations ${this._stationsOpen ? '▲' : '▼'}`
    if (this._stationsOpen) this.stationsPanelTarget.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  applyPreset(e) {
    const key = e.currentTarget.dataset.preset
    const p = PRESETS[key]
    if (!p) return
    this._pace = p.pace
    this.paceInputTarget.value = p.pace
    this.paceSelectTarget.value = p.pace
    this.fatigueTarget.value = p.fat
    this.catTarget.value = p.cat
    this.transitionTarget.value = fmtMmSs(p.trans)
    this._stTimes = { ...p.times }
    this._cat = p.cat
    this.update()
  }

  share() {
    const cat = this.catTarget.value
    const kmh = paceToKmh(this._pace) || 10.9
    const fatigue = parseFloat(this.fatigueTarget.value)
    const trans = parseMmSs(this.transitionTarget.value)
    const stTime  = Object.values(this._stTimes).reduce((a, b) => a + b * fatigue, 0)
    const trTime  = trans * 8
    const runTime = (3600 / kmh) * 8 * fatigue
    const total   = runTime + stTime + trTime
    const runPct  = ((runTime / total) * 100).toFixed(0)
    const trPct   = ((trTime  / total) * 100).toFixed(0)
    const txt = `🏁 Mon plan hybride — ${CATS[cat] ?? cat}\n⏱ Objectif : ${fmtTime(total)}\n🏃 Allure course : ${this._pace}/km\n📊 Course ${runPct}% · Stations ${((stTime/total)*100).toFixed(0)}% · Transitions ${trPct}%\n\nvia Hybrid Race Pace Lab`
    navigator.clipboard.writeText(txt).then(() => {
      const btn = this.shareBtnTarget
      const orig = btn.textContent
      btn.textContent = '✅ Copié !'
      setTimeout(() => { btn.textContent = orig }, 2000)
    })
  }

  exportPDF() {
    const cat = this.catTarget.value
    const fatigue = parseFloat(this.fatigueTarget.value)
    const trans = parseMmSs(this.transitionTarget.value)
    const kmh = paceToKmh(this._pace) || 10.9
    const runTime = (3600 / kmh) * 8 * fatigue
    const stTime  = Object.values(this._stTimes).reduce((a, b) => a + b * fatigue, 0)
    const trTime  = trans * 8
    const total   = runTime + stTime + trTime
    const format  = this.formatTarget.value
    const catLabel = CATS[cat] ?? cat
    const fmtLabel = format === 'solo' ? 'Solo' : format === 'doubles' ? 'Doubles' : 'Relais'

    exportPDF(`Plan de course — ${catLabel} — ${fmtLabel} — ${fmtTime(total)}`, [
      ['Résumé course (8 km)', [
        { Segment: 'Course (8 km)', Durée: fmtTime(runTime), '%': `${((runTime/total)*100).toFixed(0)}%` },
        { Segment: 'Stations', Durée: fmtTime(stTime), '%': `${((stTime/total)*100).toFixed(0)}%` },
        { Segment: 'Transitions', Durée: fmtTime(trTime), '%': `${((trTime/total)*100).toFixed(0)}%` },
        { Segment: 'TOTAL', Durée: fmtTime(total), '%': '100%' },
      ]],
      ['Stations fonctionnelles', STATIONS.map(s => ({
        Station: s.name,
        Charge: s.weights?.[cat] ?? '—',
        'Temps estimé': fmtMmSs(this._stTimes[s.id]),
        'Avec fatigue': fmtMmSs(Math.round(this._stTimes[s.id] * fatigue)),
      }))],
    ])
  }
}
