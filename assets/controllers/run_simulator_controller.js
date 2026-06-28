import { Controller } from '@hotwired/stimulus'
import { paceToKmh, kmhToPace, fmtTime, buildPaceOptions, exportPDF, saveSimulation } from './utils.js'

export default class extends Controller {
  static targets = [
    'btn10k', 'btnSemi', 'btnMarathon',
    'paceSelect', 'paceInput',
    'btnPos', 'btnNeg',
    'drift', 'driftLabel',
    'totalTime', 'avgPace',
    'wallWarning', 'coachMsg',
    'splits', 'refs',
  ]

  connect() {
    this._dist = 'semi'
    this._pace = '5:10'
    this._splitMode = 'pos'
    this._fillPaceSelect()
    this._setDistBtn()
    this._setSplitBtn()
    this.update()
  }

  _fillPaceSelect() {
    const opts = buildPaceOptions()
    this.paceSelectTarget.innerHTML = opts.map(p => `<option value="${p}">${p} /km</option>`).join('')
    this.paceSelectTarget.value = '5:10'
  }

  setDist(e) { this._dist = e.currentTarget.dataset.dist; this._setDistBtn(); this.update() }
  _setDistBtn() {
    [this.btn10kTarget, this.btnSemiTarget, this.btnMarathonTarget].forEach(b => b.classList.remove('btn--primary'))
    const map = { '10k': this.btn10kTarget, semi: this.btnSemiTarget, marathon: this.btnMarathonTarget }
    map[this._dist]?.classList.add('btn--primary')
  }

  setSplitPos() { this._splitMode = 'pos'; this._setSplitBtn(); this.update() }
  setSplitNeg() { this._splitMode = 'neg'; this._setSplitBtn(); this.update() }
  _setSplitBtn() {
    this.btnPosTarget.classList.toggle('btn--primary', this._splitMode === 'pos')
    this.btnNegTarget.classList.toggle('btn--primary', this._splitMode === 'neg')
  }

  onPaceSelect(e) { this._pace = e.target.value; this.paceInputTarget.value = e.target.value; this.update() }
  onPaceInput(e)  { this._pace = e.target.value; this.update() }

  update() {
    const driftPct = parseInt(this.driftTarget.value)
    const label = this._splitMode === 'pos' ? `Ralentissement progressif: ${driftPct}%` : `Accélération progressive: ${driftPct}%`
    this.driftLabelTarget.textContent = label

    const KM = this._dist === '10k' ? 10 : this._dist === 'semi' ? 21.0975 : 42.195
    const kmh = paceToKmh(this._pace) || 11.6

    const getTimeAt = (km) => {
      const drift = this._splitMode === 'pos'
        ? 1 - (km / KM) * (driftPct / 100)
        : 1 + (km / KM) * (driftPct / 100)
      return (km / (kmh * drift)) * 3600
    }

    const totalTime = getTimeAt(KM)
    const wallKm = this._dist === 'marathon' && this._splitMode === 'pos' && driftPct > 8
      ? Math.round(28 + (15 - driftPct) * 0.8) : null

    this.totalTimeTarget.textContent = fmtTime(totalTime)
    this.avgPaceTarget.textContent = kmhToPace(KM / (totalTime / 3600))

    if (wallKm) {
      this.wallWarningTarget.style.display = ''
      this.wallWarningTarget.innerHTML = `<div style="background:rgba(255,92,106,.12);border:1px solid rgba(255,92,106,.3);color:var(--danger);border-radius:9px;padding:.625rem .875rem;font-size:12px;margin-top:.75rem">⚠️ Risque de mur vers le km ${wallKm}. Partez 5 à 10 s/km plus lentement.</div>`
    } else {
      this.wallWarningTarget.style.display = 'none'
    }

    let coachMsg
    if (this._splitMode === 'neg' && driftPct > 3) coachMsg = '💪 Split négatif avec accélération marquée — stratégie exigeante.'
    else if (this._splitMode === 'neg')             coachMsg = '✅ Légère accélération en fin de course — stratégie classique bien gérée.'
    else if (driftPct > 8)                          coachMsg = '⚠️ Ralentissement fort prévu — surveille le mur. Départ trop agressif ?'
    else if (driftPct > 4)                          coachMsg = '🟡 Ralentissement modéré — pacing réaliste pour un effort soutenu.'
    else                                            coachMsg = '✅ Pacing quasi-constant — excellent indicateur de maîtrise de l\'allure.'
    this.coachMsgTarget.textContent = coachMsg

    const checkpoints = this._dist === '10k' ? [1,2,3,4,5,6,7,8,9,10]
      : this._dist === 'semi' ? [5,10,15,21.0975]
      : [5,10,15,20,25,30,35,40,42.195]

    const splits = checkpoints.map(km => ({ km, time: getTimeAt(km), pace: kmhToPace(km / (getTimeAt(km) / 3600)) }))
    this.splitsTarget.innerHTML = splits.map(s => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span style="color:var(--muted);min-width:70px">km ${s.km % 1 === 0 ? s.km : s.km.toFixed(1)}</span>
        <span style="font-family:monospace;font-weight:700">${fmtTime(s.time)}</span>
        <span class="badge" style="background:rgba(107,112,128,.13);color:var(--muted)">${s.pace}/km</span>
      </div>`).join('')

    const refs = this._dist === '10k'
      ? [['Élite H', '~27 min'], ['Élite F', '~30 min'], ['Sub 40 min', '4:00/km'], ['Sub 50 min', '5:00/km']]
      : this._dist === 'semi'
      ? [['Élite H', '~1h00'], ['Élite F', '~1h05'], ['Sub 1h30', '4:16/km'], ['Sub 2h00', '5:41/km']]
      : [['Élite H', '~2h00'], ['Élite F', '~2h14'], ['Sub 3h00', '4:16/km'], ['Sub 4h00', '5:41/km']]

    this.refsTarget.innerHTML = refs.map(([l, v]) => `
      <div style="display:flex;justify-content:space-between;font-size:12px;padding:4px 0;color:var(--muted)">
        <span>${l}</span><span style="font-weight:600;color:var(--text)">${v}</span>
      </div>`).join('')

    saveSimulation('run', { dist: this._dist, pace: this._pace, splitMode: this._splitMode, driftPct }, { totalTime })
  }

  exportPDF() {
    const KM = this._dist === '10k' ? 10 : this._dist === 'semi' ? 21.0975 : 42.195
    const driftPct = parseInt(this.driftTarget.value)
    const distLabel = this._dist === '10k' ? '10 km' : this._dist === 'semi' ? 'Semi-marathon' : 'Marathon'
    const kmh = paceToKmh(this._pace) || 11.6
    const getTimeAt = (km) => {
      const drift = this._splitMode === 'pos' ? 1 - (km / KM) * (driftPct / 100) : 1 + (km / KM) * (driftPct / 100)
      return (km / (kmh * drift)) * 3600
    }
    const totalTime = getTimeAt(KM)
    const checkpoints = this._dist === '10k' ? [1,2,3,4,5,6,7,8,9,10] : this._dist === 'semi' ? [5,10,15,21.0975] : [5,10,15,20,25,30,35,40,42.195]
    const splits = checkpoints.map(km => ({ km, time: getTimeAt(km), pace: kmhToPace(km / (getTimeAt(km) / 3600)) }))

    exportPDF(`${distLabel} — ${fmtTime(totalTime)}`, [
      ['Splits prévisionnels', splits.map(s => ({
        'Distance': `${s.km % 1 === 0 ? s.km : s.km.toFixed(1)} km`,
        'Temps cumulé': fmtTime(s.time),
        'Allure': s.pace + '/km',
      }))],
    ])
  }
}
