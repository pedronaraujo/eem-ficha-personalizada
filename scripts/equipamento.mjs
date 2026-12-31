// Adicionar Equipamento na ficha: uma janela só, para procurar nos compêndios ou criar um novo.
import { caberNaTela } from './cena.mjs'
import { cenarioDe, imagemDoCenario } from './cenarios.mjs'
import { imagemDoItem } from './ficha.mjs'

const { ApplicationV2 } = foundry.applications.api
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ''))
export const rotulo = (k) => {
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
  ui.notifications.info(`${doc.name} ${lista === 'worn' ? 'está equipado em' : 'foi para a mochila de'} ${actor.name}.`)
}

/** Abre a janela de equipamento: procurar nos compêndios ou criar um. */
export async function adicionarEquipamento(actor, lista = 'carried') {
  if (!actor.isOwner) return ui.notifications.warn(game.i18n.localize('EEM.notPermitted'))
  return new EscolherEquipamento(actor, lista).render({ force: true })
}

export class EscolherEquipamento extends ApplicationV2 {
  constructor(actor, lista = 'carried') {
    super({ id: `eem-equip-${actor.id}` })
    this.actor = actor
    this.opcoes = { lista, busca: '', pack: '' }
  }

  static DEFAULT_OPTIONS = {
    classes: ['eem-cena', 'eem-escolher-equip'],
    window: { title: 'Adicionar equipamento', icon: 'fas fa-suitcase', resizable: true },
    position: { width: 760, height: 700 },
    actions: {
      pegar: EscolherEquipamento.#pegar,
      ver: EscolherEquipamento.#ver,
      criar: EscolherEquipamento.#criar,
    },
  }

  get title() { return `Adicionar equipamento para ${this.actor.name}` }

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
    const total = ctx.packs.reduce((n, p) => n + p.itens.length, 0)
    const tem = new Set(this.actor.itemTypes.gear.map((i) => semAcento(i.name)))
    const slots = (v) => { const n = Number(v) || 0; return n ? `${String(n).replace('.', ',')} ${n > 1 ? 'espaços' : 'espaço'}` : 'Sem espaço' }
    const corpo = linhas.slice(0, 300).map((i) => {
      const ja = tem.has(semAcento(i.name))
      return `
      <li class="eem-hab eem-eq-linha" data-uuid="${esc(i.uuid)}">
        <img src="${esc(imagemDoItem(i))}" alt="">
        <div class="eem-esp"><a class="eem-eq-nome" data-action="ver" data-tooltip="Ver o item"><h3>${esc(i.name)}</h3></a><div class="eem-sub">${esc(rotulo(i.system?.traitType) || i.pack)}</div></div>
        <span class="eem-eq-info">${esc(slots(i.system?.slots))}</span>
        <span class="eem-eq-info">${esc(rotulo(i.system?.cost))}</span>
        ${ja ? '<span class="eem-tira ouro">Já tem</span>' : ''}
        <button type="button" class="eem-bt p ${ja ? '' : 'v'}" data-action="pegar">${ja ? 'Pegar outro' : 'Pegar'}</button>
      </li>`
    }).join('')
    const div = document.createElement('div')
    div.className = 'eem-eq'
    div.innerHTML = `
      <h1 class="eem-nome">Adicionar equipamento</h1>
      <div class="eem-pag eem-eq-pagina">
      <div class="eem-lin">
        <input type="search" name="busca" class="eem-esp" placeholder="Procurar entre ${total} itens" value="${esc(o.busca)}">
        <button type="button" class="eem-bt" data-action="criar"><i class="fas fa-plus"></i> Criar um</button>
      </div>
      <div class="eem-lin">
        <select name="pack" class="eem-esp" aria-label="Compêndio"><option value="">Todos os compêndios</option>${opPacks}</select>
        <select name="lista" aria-label="Onde guardar">
          <option value="carried" ${o.lista !== 'worn' ? 'selected' : ''}>Vai para a mochila</option>
          <option value="worn" ${o.lista === 'worn' ? 'selected' : ''}>Já equipado</option>
        </select>
      </div>
      <ul class="eem-eq-lista eem-rola">${corpo || '<li class="eem-vazio">Nenhum equipamento com esse nome.</li>'}</ul>
      ${linhas.length > 300 ? `<p class="eem-sub">Mostrando 300 de ${linhas.length}. Escreva parte do nome para achar o resto.</p>` : ''}
      </div>`
    return div
  }

  _eemCabe = true

  async _onFirstRender(ctx, opts) {
    await super._onFirstRender(ctx, opts)
    caberNaTela(this)
  }

  _replaceHTML(result, content) { content.replaceChildren(result) }

  _onRender(ctx, opts) {
    super._onRender?.(ctx, opts)
    const el = this.element
    el.dataset.theme = 'default'
    el.style.backgroundImage = `url("${imagemDoCenario(cenarioDe(this.actor))}")`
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
    if (!uuid) return
    await pegarDoCompendio(this.actor, uuid, this.opcoes.lista)
    const topo = this.element.querySelector('.eem-eq-lista')?.scrollTop ?? 0
    await this.render()
    const l = this.element.querySelector('.eem-eq-lista')
    if (l) l.scrollTop = topo
  }

  static async #criar() {
    await criarEquipamento(this.actor, this.opcoes.lista)
    this.close()
  }

  static async #ver(_e, el) {
    const doc = await fromUuid(el.closest('[data-uuid]')?.dataset.uuid)
    doc?.sheet.render(true)
  }
}

