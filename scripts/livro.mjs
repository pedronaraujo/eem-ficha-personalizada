// Moldura de livro das fichas: fitas marcadoras do lado de fora, arte saindo do cabeçalho e botão Editar na capa.

const FITA = 178 // largura da fita aberta
const FITA_SO = 76 // só o ícone, em telas estreitas
export const FITAS = {
  habilidades: 'varinha', inventory: 'mochila', notes: 'pena_escrever', effects: 'espiral',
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

/** Acrescenta à ficha do sistema o que toda janela em forma de livro precisa. */
export function comLivro(Base) {
  return class FichaLivro extends Base {
    _eemMenuCond = false

    /** Dá nome e ícone às fitas. */
    _eemFitas(tabs) {
      for (const [id, t] of Object.entries(tabs ?? {})) t.fita = FITAS[id] ?? 'livro'
      return tabs
    }

    /** O interruptor de edição do sistema ficava dentro das abas; aqui é um botão na capa. */
    _renderModeToggle() {
      const topo = this.element.querySelector('.window-header')
      if (!topo) return
      let b = topo.querySelector('.eem-editar')
      if (!b) {
        b = document.createElement('button')
        b.type = 'button'
        b.dataset.action = 'toggleMode'
        topo.querySelector('.window-title')?.after(b)
      }
      b.className = `header-control eem-editar fas ${this.isEditMode ? 'fa-check' : 'fa-pen'}`
      b.textContent = this.isEditMode ? 'Pronto' : 'Editar'
    }

    async _onRender(context, options) {
      await super._onRender(context, options)
      const el = this.element
      el.dataset.theme = 'default'
      el.classList.toggle('eem-editando', !!context.editable)
      const heroi = el.querySelector('.eem-heroi')
      if (heroi) conferirRecorte(heroi)
      this._eemAjustarFitas()
    }

    async _onFirstRender(context, options) {
      await super._onFirstRender(context, options)
      const max = window.innerWidth - FITA_SO - 20
      if (this.position.width > max) this.setPosition({ width: max, left: 10 })
      // Clique fora fecha os menus suspensos.
      this.element.addEventListener('pointerdown', (ev) => {
        if (this._eemMenuCond && !ev.target.closest('.eem-conds')) this._eemAbrirCond(false)
        if (!ev.target.closest('.eem-novo')) this.element.querySelectorAll('.eem-menu').forEach((m) => { m.hidden = true })
      })
    }

    /** As fitas ficam fora da janela: não deixa que saiam da tela pela direita. */
    _updatePosition(position) {
      const p = super._updatePosition(position)
      if (this.minimized || typeof p.width !== 'number') return p
      const fita = window.innerWidth - p.width >= FITA ? FITA : FITA_SO
      p.left = Math.max(0, Math.min(p.left, window.innerWidth - p.width - fita))
      return p
    }

    setPosition(position) {
      const p = super.setPosition(position)
      this._eemAjustarFitas()
      return p
    }

    _eemAjustarFitas() {
      const f = this.element?.querySelector('.eem-fitas')
      f?.classList.toggle('so', window.innerWidth - this.element.offsetWidth < FITA)
      if (!this.minimized) this.element?.classList.toggle('eem-baixa', this.element.offsetHeight < 790)
    }

    _eemAbrirCond(v = !this._eemMenuCond) {
      this._eemMenuCond = v
      const m = this.element.querySelector('.eem-menu-cond')
      if (m) m.hidden = !v
      this.element.querySelector('.eem-conds > [data-action="eemMenuCond"]')?.setAttribute('aria-expanded', String(v))
    }
  }
}

