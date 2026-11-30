// Adicionar Equipamento na ficha: perguntar se cria um novo ou pega de um compêndio,
// e uma janela para escolher equipamentos dos compêndios (busca, compêndio, Vestido/Carregado).
const { ApplicationV2, DialogV2 } = foundry.applications.api
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ''))
const rotulo = (k) => {
  if (!k) return ''
  const chave = `EEM.${String(k).charAt(0).toLowerCase()}${String(k).slice(1)}`
  return game.i18n.has(chave) ? game.i18n.localize(chave) : String(k)
}
const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Compêndios de Itens que têm equipamentos (tipo gear). */
async function compendios() {
  const out = []
  for (const pack of game.packs) {
    if (pack.documentName !== 'Item' || !pack.visible) continue
    const idx = await pack.getIndex({ fields: ['img', 'type', 'system.traitType', 'system.cost', 'system.slots'] })
    const itens = idx.filter((i) => i.type === 'gear')
    if (itens.length) out.push({ id: pack.collection, nome: pack.title, itens })
  }
  return out
}

/** Cria o equipamento novo, como o botão do sistema fazia (e abre a ficha do item). */
export async function criarEquipamento(actor, lista) {
  const [item] = await actor.createEmbeddedDocuments('Item', [{
    name: game.i18n.format('EEM.newItem', { type: game.i18n.localize('TYPES.Item.gear') }),
    type: 'gear',
    system: { worn: lista === 'worn' },
  }])
  item?.sheet.render(true)
}

/** Copia um equipamento do compêndio para a ficha. */
export async function pegarDoCompendio(actor, uuid, lista) {
  const doc = await fromUuid(uuid)
  if (!doc) return ui.notifications.error('Equipamento não encontrado no compêndio.')
  const obj = doc.toObject()
  delete obj._id
  obj.folder = null
  obj.system = { ...obj.system, worn: lista === 'worn' }
  obj._stats = { ...(obj._stats ?? {}), compendiumSource: uuid }
  await actor.createEmbeddedDocuments('Item', [obj])
  ui.notifications.info(`${doc.name} foi para ${lista === 'worn' ? 'Vestido' : 'Carregado'} de ${actor.name}.`)
}

/** Pergunta: criar novo ou pegar do compêndio. */
export async function adicionarEquipamento(actor, lista = 'carried') {
  if (!actor.isOwner) return ui.notifications.warn(game.i18n.localize('EEM.notPermitted'))
  const escolha = await DialogV2.wait({
    window: { title: 'Adicionar Equipamento', icon: 'fas fa-backpack' },
    classes: ['eem-ilustrada-dialogo'],
    content: '<p>Você quer criar um equipamento novo ou pegar um pronto de um compêndio?</p>',
    buttons: [
      { action: 'compendio', label: 'Do compêndio', icon: 'fas fa-book-open', default: true },
      { action: 'criar', label: 'Criar novo', icon: 'fas fa-plus' },
    ],
    rejectClose: false,
  })
  if (escolha === 'criar') return criarEquipamento(actor, lista)
  if (escolha === 'compendio') return new EscolherEquipamento(actor, lista).render({ force: true })
}

export class EscolherEquipamento extends ApplicationV2 {
  constructor(actor, lista = 'carried') {
    super({ id: `eem-equip-${actor.id}` })
    this.actor = actor
    this.opcoes = { lista, busca: '', pack: '' }
  }

  static DEFAULT_OPTIONS = {
    classes: ['eem-escolher-equip'],
    window: { title: 'Equipamentos do compêndio', icon: 'fas fa-book-open', resizable: true },
    position: { width: 620, height: 640 },
    actions: {
      pegar: EscolherEquipamento.#pegar,
      ver: EscolherEquipamento.#ver,
    },
  }

  get title() { return `Equipamentos do compêndio · ${this.actor.name}` }

  async _prepareContext() {
    this._packs ??= await compendios()
    return { packs: this._packs }
  }

  async _renderHTML(ctx) {
    const o = this.opcoes
    const busca = semAcento(o.busca.trim())
    const linhas = []
    for (const p of ctx.packs) {
      if (o.pack && p.id !== o.pack) continue
      for (const i of p.itens) {
        if (busca && !semAcento(i.name).includes(busca)) continue
        linhas.push({ ...i, pack: p.nome })
      }
    }
    linhas.sort((a, b) => a.name.localeCompare(b.name, 'pt'))
    const opPacks = ctx.packs.map((p) => `<option value="${esc(p.id)}" ${p.id === o.pack ? 'selected' : ''}>${esc(p.nome)} (${p.itens.length})</option>`).join('')
    const corpo = linhas.slice(0, 300).map((i) => `
      <li class="eem-eq-linha" data-uuid="${esc(i.uuid)}">
        <img src="${esc(i.img)}" alt="">
        <a class="eem-eq-nome" data-action="ver" data-tooltip="Ver o item">${esc(i.name)}</a>
        <span class="eem-eq-info">${esc(rotulo(i.system?.traitType))}</span>
        <span class="eem-eq-info curta">${esc(i.system?.slots ?? '')}</span>
        <span class="eem-eq-info curta">${esc(rotulo(i.system?.cost))}</span>
        <button type="button" class="eem-eq-pegar" data-action="pegar" data-tooltip="Pôr na ficha"><i class="fas fa-plus"></i></button>
      </li>`).join('')
    const div = document.createElement('div')
    div.className = 'eem-eq'
    div.innerHTML = `
      <div class="eem-eq-filtros">
        <input type="search" name="busca" placeholder="Buscar pelo nome…" value="${esc(o.busca)}">
        <select name="pack"><option value="">Todos os compêndios</option>${opPacks}</select>
        <select name="lista">
          <option value="carried" ${o.lista !== 'worn' ? 'selected' : ''}>${esc(game.i18n.localize('EEM.carried'))}</option>
          <option value="worn" ${o.lista === 'worn' ? 'selected' : ''}>${esc(game.i18n.localize('EEM.worn'))}</option>
        </select>
      </div>
      <div class="eem-eq-cab"><span></span><span>${esc(game.i18n.localize('EEM.name'))}</span><span>${esc(game.i18n.localize('EEM.traitType'))}</span><span class="curta">${esc(game.i18n.localize('EEM.slots'))}</span><span class="curta">${esc(game.i18n.localize('EEM.cost'))}</span><span></span></div>
      <ul class="eem-eq-lista">${corpo || '<li class="eem-eq-vazio">Nenhum equipamento encontrado.</li>'}</ul>
      ${linhas.length > 300 ? `<p class="eem-eq-mais">Mostrando 300 de ${linhas.length}. Refine a busca.</p>` : ''}`
    return div
  }

  _replaceHTML(result, content) { content.replaceChildren(result) }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts)
    const el = this.element
    const busca = el.querySelector('[name=busca]')
    let t
    busca?.addEventListener('input', (ev) => {
      clearTimeout(t)
      t = setTimeout(async () => {
        this.opcoes.busca = ev.target.value
        await this.render()
        const b = this.element.querySelector('[name=busca]')
        b?.focus(); b?.setSelectionRange(b.value.length, b.value.length)
      }, 200)
    })
    el.querySelector('[name=pack]')?.addEventListener('change', (ev) => { this.opcoes.pack = ev.target.value; this.render() })
    el.querySelector('[name=lista]')?.addEventListener('change', (ev) => { this.opcoes.lista = ev.target.value })
  }

  static async #pegar(_e, el) {
    const uuid = el.closest('[data-uuid]')?.dataset.uuid
    if (uuid) await pegarDoCompendio(this.actor, uuid, this.opcoes.lista)
  }

  static async #ver(_e, el) {
    const doc = await fromUuid(el.closest('[data-uuid]')?.dataset.uuid)
    doc?.sheet.render(true)
  }
}

