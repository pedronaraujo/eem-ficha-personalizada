// Janela em forma de cenário: fundo à escolha, nome que se ajusta ao espaço, botões Fundo e Editar no topo.
import { ID } from './util.mjs'
import { CENARIOS, cenarioDe, imagemDoCenario } from './cenarios.mjs'

/** Desenho de cada aba (assets/abas): as abas são lugares numa trilha. */
export const LUGARES = {
  habilidades: 'torre', inventory: 'tenda', notes: 'livro_aberto', effects: 'caldeirao',
  combate: 'espadas_cruzadas', sobre: 'livro_aberto', main: 'pergaminho',
}

/** Arte com fundo opaco (foto, retrato quadrado) ganha moldura; recorte transparente fica solto. */
function conferirRecorte(img) {
  const ver = () => {
    let opaca = true
    try {
      const c = document.createElement('canvas')
      c.width = c.height = 12
      const x = c.getContext('2d', { willReadFrequently: true })
      x.drawImage(img, 0, 0, 12, 12)
      const alfa = (a, b) => x.getImageData(a, b, 1, 1).data[3]
      opaca = [[0, 0], [11, 0], [0, 11], [11, 11]].filter(([a, b]) => alfa(a, b) > 200).length >= 3
    } catch { /* imagem de outro site: trata como opaca */ }
    img.classList.toggle('moldura', opaca)
  }
  if (img.complete && img.naturalWidth) ver()
  else img.addEventListener('load', ver, { once: true })
}

/** Diminui a letra do nome até caber; se for longo demais, quebra em duas linhas. */
export function ajustarNome(h, maior, menor) {
  if (!h?.clientWidth) return
  h.style.whiteSpace = 'nowrap'
  let t = maior
  h.style.fontSize = `${t}px`
  while (h.scrollWidth > h.clientWidth && t > menor) h.style.fontSize = `${t -= 2}px`
  if (h.scrollWidth <= h.clientWidth) return
  h.style.whiteSpace = 'normal'
}

/**
 * Celular em pé: o Foundry não se adapta à tela e o navegador finge uma página de 980 px, com a letra miúda.
 * A janela ocupa a tela toda, com largura de celular (480) ampliada para voltar ao tamanho de leitura.
 * Devolve null em qualquer outra tela.
 */
function posicaoDeCelular() {
  const { clientWidth: w, clientHeight: h } = document.documentElement
  const celular = w < 600 || (h > w && Math.min(screen.width, screen.height) < 600)
  if (!celular) return null
  const scale = Math.max(1, (w - 12) / 480)
  return { scale, width: Math.floor((w - 12) / scale), height: Math.floor((h - 12) / scale), left: 6, top: 6 }
}

/** Ajusta a janela à tela ao abrir e quando o aparelho gira. */
export function caberNaTela(app) {
  if (!app.element || app.minimized) return
  const celular = posicaoDeCelular()
  const era = app.element.classList.contains('eem-celular')
  app.element.classList.toggle('eem-celular', !!celular)
  if (celular) { app.setPosition(celular); return }
  const p = era ? { ...app.position, ...app.options.position, scale: 1 } : app.position
  const width = Math.min(p.width, window.innerWidth - 16)
  const height = Math.min(p.height, window.innerHeight - 16)
  if (era || width !== p.width || height !== p.height) app.setPosition({ scale: p.scale, width, height, left: Math.max(8, (window.innerWidth - width) / 2), top: Math.max(8, (window.innerHeight - height) / 2) })
}

// Só a largura interessa: o teclado do celular muda a altura e não pode mexer na janela.
let larguraDaTela = document.documentElement.clientWidth
window.addEventListener('resize', () => {
  const w = document.documentElement.clientWidth
  if (w === larguraDaTela) return
  larguraDaTela = w
  const celular = !!posicaoDeCelular()
  for (const app of foundry.applications.instances.values()) {
    if (app.element?.classList.contains('eem-cena') && app._eemCabe && (celular || app.element.classList.contains('eem-celular'))) caberNaTela(app)
  }
})

/** Acrescenta à ficha do sistema o que as duas fichas ilustradas têm em comum. */
export function comCenario(Base) {
  return class FichaCenario extends Base {
    _eemMenuCond = false
    _eemMenuCena = false
    _eemCabe = true
    /** Em janela estreita, mostra as placas (ou a arte do adversário) no lugar da página da aba. */
    _eemLateral = !!this.document.system?.skills && this.document.type === 'player'

    /** O nome já está no cenário; o título só aparece com a janela minimizada. */
    get title() { return this.document.name }

    /** Dá o desenho de cada aba. */
    _eemLugares(tabs) {
      for (const [id, t] of Object.entries(tabs ?? {})) t.lugar = LUGARES[id] ?? 'livro_aberto'
      return tabs
    }

    /** O interruptor de edição do sistema ficava dentro das abas; aqui é um botão no topo da janela, ao lado do de Fundo. */
    _renderModeToggle() {
      const topo = this.element.querySelector('.window-header')
      if (!topo) return
      const botao = (classe, acao) => {
        let b = topo.querySelector(`.${classe}`)
        if (!b) {
          b = document.createElement('button')
          b.type = 'button'
          b.className = `header-control largo eem-so-aberta ${classe}`
          b.dataset.action = acao
          topo.insertBefore(b, topo.querySelector('button.header-control:not(.largo)'))
        }
        return b
      }
      const fundo = botao('eem-fundo', 'eemMenuCena')
      fundo.innerHTML = '<i class="fas fa-mountain-sun" inert></i> Fundo'
      fundo.dataset.tooltip = 'Escolher o cenário desta ficha'
      fundo.hidden = !this.document.isOwner
      const editar = botao('eem-editar', 'toggleMode')
      editar.innerHTML = this.isEditMode ? '<i class="fas fa-check" inert></i> Pronto' : '<i class="fas fa-pen" inert></i> Editar'
    }

    async _onRender(context, options) {
      await super._onRender(context, options)
      const el = this.element
      el.dataset.theme = 'default'
      el.classList.toggle('eem-editando', !!context.editable)
      this._eemVerLateral()
      // O sistema força fundo branco com !important; só um estilo no próprio elemento vence.
      el.querySelector('.window-content').style.setProperty('background', 'none', 'important')
      this._eemPintarCena()
      const heroi = el.querySelector('.eem-heroi')
      if (heroi) conferirRecorte(heroi)
      this._eemAjustar()
      // Na primeira vez a letra do nome ainda pode estar baixando: mede de novo quando ela chega.
      document.fonts?.load('40px Sancreek').then(() => this.rendered && this._eemAjustar()).catch(() => {})
    }

    async _onFirstRender(context, options) {
      await super._onFirstRender(context, options)
      caberNaTela(this)
      // Clique fora fecha os menus suspensos.
      this.element.addEventListener('pointerdown', (ev) => {
        if (this._eemMenuCond && !ev.target.closest('.eem-conds')) this._eemAbrirCond(false)
        if (this._eemMenuCena && !ev.target.closest('.eem-menu-cena, .eem-fundo')) this._eemAbrirCena(false)
        if (!ev.target.closest('.eem-novo')) this.element.querySelectorAll('.eem-novo .eem-menu').forEach((m) => { m.hidden = true })
      })
      this.element.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Escape' || !(this._eemMenuCena || this._eemMenuCond)) return
        ev.stopPropagation()
        this._eemAbrirCena(false)
        this._eemAbrirCond(false)
      })
    }

    _eemVerLateral(v = this._eemLateral) {
      this._eemLateral = v
      this.element.classList.toggle('eem-ver-lateral', v)
      this.element.querySelector('.eem-lugar-lateral')?.setAttribute('aria-pressed', String(v))
    }

    changeTab(...args) {
      super.changeTab(...args)
      if (this.element) this._eemVerLateral(false)
    }

    setPosition(position) {
      const p = super.setPosition(position)
      this._eemAjustar()
      return p
    }

    _eemAjustar() {
      if (this.minimized || !this.element) return
      ajustarNome(this.element.querySelector('.eem-nome'), this.element.offsetWidth < 760 ? 46 : this.element.offsetHeight < 720 || this.element.offsetWidth < 1140 ? 56 : 72, this.element.offsetWidth < 760 ? 32 : 40)
    }

    _eemAbrirCond(v = !this._eemMenuCond) {
      this._eemMenuCond = v
      const m = this.element.querySelector('.eem-menu-cond')
      if (m) m.hidden = !v
      this.element.querySelector('.eem-conds > [data-action="eemMenuCond"]')?.setAttribute('aria-expanded', String(v))
    }

    /** Põe o cenário escolhido atrás da ficha e marca qual é ele no menu. */
    _eemPintarCena() {
      const id = cenarioDe(this.document)
      if (this.element.dataset.cenario !== id) {
        this.element.dataset.cenario = id
        this.element.style.backgroundImage = `url("${imagemDoCenario(id)}")`
      }
      this.element.querySelectorAll('.eem-cena-op').forEach((b) => {
        b.classList.toggle('sel', b.dataset.cenario === id)
        b.setAttribute('aria-pressed', String(b.dataset.cenario === id))
      })
    }

    /** Menu de fundos. Fica aberto enquanto a pessoa experimenta; fecha no X ou clicando fora. */
    _eemAbrirCena(v = !this._eemMenuCena) {
      this._eemMenuCena = v
      let m = this.element.querySelector('.eem-menu-cena')
      if (!v) { m?.remove(); return }
      if (!m) {
        m = document.createElement('div')
        m.className = 'eem-menu eem-menu-cena eem-folha'
        m.setAttribute('role', 'group')
        m.setAttribute('aria-label', 'Fundo da ficha')
        m.innerHTML = `<div class="eem-lin"><h2 class="eem-esp">Fundo da ficha</h2><button type="button" class="eem-bt q p" data-action="eemMenuCena" aria-label="Fechar"><i class="fas fa-xmark" inert></i></button></div>
          <div class="eem-cenas">${CENARIOS.map((c) => `<button type="button" class="eem-cena-op" data-action="eemCenario" data-cenario="${c.id}"><img src="${imagemDoCenario(c.id, true)}" alt=""><span>${c.nome}</span></button>`).join('')}</div>`
        this.element.querySelector('.window-content').append(m)
      }
      this._eemPintarCena()
    }

    /** Ações que toda ficha com cenário tem (cada ficha junta às suas em DEFAULT_OPTIONS). */
    static ACOES_CENA = {
      eemLateral() { this._eemVerLateral(true); this._eemAjustar() },
      eemMenuCond() { this._eemAbrirCond() },
      eemMenuCena() { this._eemAbrirCena() },
      async eemCenario(_ev, alvo) {
        if (!this.document.isOwner) return
        await this.document.update({ [`flags.${ID}.cenario`]: alvo.dataset.cenario })
      },
    }
  }
}
