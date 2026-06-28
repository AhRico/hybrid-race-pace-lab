import { Controller } from '@hotwired/stimulus'
import { paceToKmh, kmhToPace, splitTime, fmtTime, buildPaceOptions, saveSimulation } from './utils.js'

export default class extends Controller {
  static targets = [
    'btnPace', 'btnSpeed',
    'paceField', 'speedField',
    'paceSelect', 'paceInput', 'speedInput',
    'resultPace', 'resultKmh', 'resultMile',
    'coachMsg', 'splits', 'zones'
  ]

  connect() {
    this._mode = 'pace'
    this._kmh = null
    this._fillPaceSelect()
    this._setActiveBtn(this.btnPaceTarget, this.btnSpeedTarget)
    this.update()
  }

  _fillPaceSelect() {
    const opts = buildPaceOptions()
    this.paceSelectTarget.innerHTML = opts.map(p => `<option value="${p}">${p} /km</option>`).join('')
    this.paceSelectTarget.value = '5:00'
  }

  setModePace() {
    this._mode = 'pace'
    this.paceFieldTarget.style.display = ''
    this.speedFieldTarget.style.display = 'none'
    this._setActiveBtn(this.btnPaceTarget, this.btnSpeedTarget)
    this.update()
  }

  setModeSpeed() {
    this._mode = 'speed'
    this.paceFieldTarget.style.display = 'none'
    this.speedFieldTarget.style.display = ''
    this._setActiveBtn(this.btnSpeedTarget, this.btnPaceTarget)
    this.update()
  }

  onPaceSelect(e) { this.paceInputTarget.value = e.target.value; this.update() }
  onPaceInput(e)  { this.paceSelectTarget.value = e.target.value; this.update() }
  onSpeedInput()  { this.update() }

  update() {
    const kmh = this._mode === 'pace'
      ? paceToKmh(this.paceInputTarget.value)
      : (parseFloat(this.speedInputTarget.value) || null)

    this._kmh = kmh
    const pace = kmh ? kmhToPace(kmh) : '--:--'

    this.resultPaceTarget.textContent = pace
    this.resultKmhTarget.textContent  = kmh ? kmh.toFixed(2) : '--'
    this.resultMileTarget.textContent = kmh ? kmhToPace(kmh / 1.60934) : '--:--'

    this._renderCoachMsg(kmh)
    this._renderSplits(kmh)
    this._renderZones(kmh)

    if (kmh) saveSimulation('converter', { mode: this._mode, pace, kmh }, { pace, kmh })
  }

  _renderCoachMsg(kmh) {
    if (!kmh) { this.coachMsgTarget.style.display = 'none'; return }
    let msg
    if (kmh >= 15) msg = '💨 Allure élite — niveau sub-4:00/km. Très rare en hybride complet.'
    else if (kmh >= 12) msg = '🔥 Allure compétitrice solide. Vise un top 10-20% en hybride RX.'
    else if (kmh >= 10) msg = '✅ Bonne allure intermédiaire. Cohérente avec un finish entre 1h20 et 1h45.'
    else if (kmh >= 8)  msg = '🟡 Allure modérée. Économise de l\'énergie pour les stations.'
    else                msg = '🟢 Allure prudente. Idéal pour découvrir le format sans s\'épuiser.'
    this.coachMsgTarget.style.display = ''
    this.coachMsgTarget.innerHTML = `🧠 <strong>Coach :</strong> ${msg}`
  }

  _renderSplits(kmh) {
    const splits = [
      { l: '400 m', km: 0.4 }, { l: '600 m', km: 0.6 }, { l: '800 m', km: 0.8 },
      { l: '1 km', km: 1 }, { l: '5 km', km: 5 }, { l: '10 km', km: 10 },
      { l: 'Semi (21,1 km)', km: 21.0975 }, { l: 'Marathon (42,2 km)', km: 42.195 },
      { l: '8 km hybride', km: 8, hi: true },
    ]
    this.splitsTarget.innerHTML = splits.map(s => `
      <div style="display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span style="color:${s.hi ? 'var(--accent)' : 'var(--muted)'};font-weight:${s.hi ? 700 : 400}">${s.l}</span>
        <span style="font-weight:700;color:${s.hi ? 'var(--accent)' : 'var(--text)'};font-family:monospace">${splitTime(kmh, s.km)}</span>
      </div>`).join('')
  }

  _renderZones(kmh) {
    const zones = [
      { z: 'Z1 Récup',     mult: 1.35, c: 'var(--info)' },
      { z: 'Z2 Endurance', mult: 1.18, c: 'var(--accent)' },
      { z: 'Z3 Tempo',     mult: 1.06, c: 'var(--green)' },
      { z: 'Z4 Seuil',     mult: 0.97, c: 'var(--warning)' },
      { z: 'Z5 VO2max',    mult: 0.90, c: 'var(--danger)' },
    ]
    this.zonesTarget.innerHTML = zones.map(z => `
      <div class="metric" style="flex:1 1 110px;border-color:${z.c}">
        <div class="metric__value" style="color:${z.c};font-size:17px">${kmh ? kmhToPace(kmh * (1 / z.mult)) : '--:--'}</div>
        <div class="metric__label">${z.z}</div>
      </div>`).join('')
  }

  _setActiveBtn(active, inactive) {
    const on  = 'btn--primary'
    active.classList.add(on)
    inactive.classList.remove(on)
  }
}
