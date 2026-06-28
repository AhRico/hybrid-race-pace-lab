import { Controller } from '@hotwired/stimulus'
import { paceToKmh, fmtTime, parseMmSs, saveSimulation } from './utils.js'

export default class extends Controller {
  static targets = [
    'basePace', 'baseSt', 'baseTr',
    'baseTotal',
    'paceG', 'paceGLabel',
    'stG', 'stGLabel',
    'trG', 'trGLabel',
    'scenarios', 'coachMsg',
  ]

  connect() { this.update() }

  update() {
    const kmh = paceToKmh(this.basePaceTarget.value) || 10.9
    const baseSt = parseMmSs(this.baseStTarget.value)
    const baseTr = parseMmSs(this.baseTrTarget.value)
    const paceG = parseInt(this.paceGTarget.value)
    const stG   = parseInt(this.stGTarget.value)
    const trG   = parseInt(this.trGTarget.value)

    this.paceGLabelTarget.textContent = `${paceG}%`
    this.stGLabelTarget.textContent   = `${stG}%`
    this.trGLabelTarget.textContent   = `${trG}%`

    const BASE_RUN = (3600 / kmh) * 8
    const BASE_ST  = baseSt * 8
    const BASE_TR  = baseTr * 8
    const baseTotal = BASE_RUN + BASE_ST + BASE_TR

    this.baseTotalTarget.textContent = fmtTime(baseTotal)

    const scenarios = [
      { l: 'Améliorer l\'allure', gain: BASE_RUN * paceG / 100, c: '#00E5A0', icon: '🏃', desc: `-${paceG}% course` },
      { l: 'Efficacité stations',  gain: BASE_ST * stG / 100,   c: '#4DA6FF', icon: '💪', desc: `-${stG}% stations` },
      { l: 'Réduire transitions',  gain: BASE_TR * trG / 100,   c: '#FFB84D', icon: '⏱',  desc: `-${trG}% transitions` },
    ]
    const maxG = Math.max(...scenarios.map(s => s.gain), 1)
    const best = [...scenarios].sort((a, b) => b.gain - a.gain)[0]

    this.scenariosTarget.innerHTML = scenarios.map(s => `
      <div style="margin-bottom:1.125rem">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
          <span style="font-size:13px;font-weight:600">${s.icon} ${s.l}</span>
          <div>
            <span class="badge" style="background:rgba(0,0,0,.2);color:${s.c}">−${fmtTime(s.gain)}</span>
            <span style="font-size:10px;color:var(--muted);margin-left:6px">${s.desc}</span>
          </div>
        </div>
        <div style="height:7px;background:var(--border);border-radius:7px;overflow:hidden">
          <div style="height:100%;width:${(s.gain / maxG) * 100}%;background:${s.c};border-radius:7px;transition:width .5s ease"></div>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px">
          Nouveau total : ${fmtTime(baseTotal - s.gain)} · gain de ${((s.gain / baseTotal) * 100).toFixed(1)}%
        </div>
      </div>`).join('')

    let coachMsg
    if (best.l === 'Réduire transitions') coachMsg = 'Les transitions sont ton levier n°1. C\'est un gain quasi gratuit — pas besoin d\'entraînement supplémentaire.'
    else if (best.l === 'Efficacité stations') coachMsg = 'Tes stations sont le point d\'amélioration principal. Intègre-les en circuit training à l\'entraînement.'
    else coachMsg = 'La course est ton principal frein. Un travail de fond (VMA, seuil) te fera gagner le plus de temps.'
    this.coachMsgTarget.textContent = coachMsg

    saveSimulation('strategy', { basePace: this.basePaceTarget.value, baseSt, baseTr, paceG, stG, trG }, { best: best.l })
  }
}
