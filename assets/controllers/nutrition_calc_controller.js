import { Controller } from '@hotwired/stimulus'
import { saveSimulation } from './utils.js'

export default class extends Controller {
  static targets = [
    'btnM', 'btnF',
    'weight', 'weightLabel',
    'duration', 'durationLabel',
    'temp', 'tempLabel',
    'btnLeger', 'btnModere', 'btnIntense', 'btnMax',
    'metrics', 'timeline',
  ]

  connect() {
    this._sex = 'm'
    this._intensity = 'modere'
    this._hydLevel = 'normal'
    this._nutrStrat = 'standard'
    this._setSexBtn()
    this._setIntensityBtn()
    this.update()
  }

  setSexM() { this._sex = 'm'; this._setSexBtn(); this.update() }
  setSexF() { this._sex = 'f'; this._setSexBtn(); this.update() }
  _setSexBtn() {
    this.btnMTarget.classList.toggle('btn--primary', this._sex === 'm')
    this.btnFTarget.classList.toggle('btn--primary', this._sex === 'f')
  }

  setIntensity(e) { this._intensity = e.currentTarget.dataset.intensity; this._setIntensityBtn(); this.update() }
  _setIntensityBtn() {
    const map = { leger: this.btnLegerTarget, modere: this.btnModereTarget, intense: this.btnIntenseTarget, max: this.btnMaxTarget }
    Object.entries(map).forEach(([k, btn]) => btn.classList.toggle('btn--primary', k === this._intensity))
  }

  update() {
    const weight   = parseInt(this.weightTarget.value)
    const duration = parseInt(this.durationTarget.value)
    const temp     = parseInt(this.tempTarget.value)

    this.weightLabelTarget.textContent   = `${weight} kg`
    this.durationLabelTarget.textContent = `${duration} min`
    this.tempLabelTarget.textContent     = `${temp}°C`

    const mult     = { leger: 0.7, modere: 1.0, intense: 1.3, max: 1.6 }[this._intensity]
    const hydMult  = { leger: 0.8, normal: 1.0, eleve: 1.25 }[this._hydLevel]
    const nutrMult = { aucune: 0.7, standard: 1.0, optimisee: 1.2 }[this._nutrStrat]
    const sexMult  = this._sex === 'f' ? 0.88 : 1

    const carbPerH = Math.round((40 + (weight - 70) * 0.3) * mult * sexMult * nutrMult)
    const hydPerH  = Math.round((500 + (temp - 15) * 25) * mult * hydMult)
    const sodium   = Math.round(600 * mult * hydMult * (duration / 60))
    const gels     = Math.ceil(carbPerH * (duration / 60) / 22)

    this.metricsTarget.innerHTML = [
      { v: `${carbPerH}g`, l: 'glucides/h',  c: 'var(--accent)' },
      { v: `${hydPerH}ml`, l: 'eau/h',       c: 'var(--info)' },
      { v: `${sodium}mg`,  l: 'sodium total', c: 'var(--warning)' },
      { v: gels,           l: 'gels ~22g',   c: 'var(--purple)' },
    ].map(m => `
      <div class="metric" style="border-color:${m.c}">
        <div class="metric__value" style="color:${m.c};font-size:${m.v.toString().length > 5 ? 17 : 22}px">${m.v}</div>
        <div class="metric__label">${m.l}</div>
      </div>`).join('')

    const timeline = []
    for (let t = 20; t <= duration; t += 20) {
      timeline.push({ t, carbs: Math.round(carbPerH * 20 / 60), water: Math.round(hydPerH * 20 / 60) })
    }

    this.timelineTarget.innerHTML = timeline.length === 0
      ? '<div style="color:var(--muted);font-size:12px">Durée trop courte pour un ravitaillement planifié.</div>'
      : timeline.map(t => `
        <div style="display:flex;align-items:center;gap:10px;padding:6px 10px;background:var(--surface2);border-radius:7px;font-size:12px;margin-bottom:4px">
          <span class="badge" style="background:rgba(107,112,128,.13);color:var(--muted)">T+${t.t}min</span>
          <span style="color:var(--accent)">🍬 ${t.carbs}g</span>
          <span style="color:var(--info)">💧 ${t.water}ml</span>
        </div>`).join('')

    saveSimulation('nutrition', { weight, duration, temp, sex: this._sex, intensity: this._intensity }, { carbPerH, hydPerH, sodium, gels })
  }
}
