// Ficha ilustrada do personagem: estende a ficha do sistema e troca o visual (livro de aventura com fitas, cartas com botão Usar).
import { adicionarEquipamento, rotulo } from './equipamento.mjs'
import { comLivro } from './livro.mjs'
import { ID, PATREON, ATRIBUTOS, SKILLS, CONDICOES, DESCRICOES, CUSTO_XP, estado, tpl, patreon } from './util.mjs'

// Automação vem do módulo do Patreon (se ativo); sem ele, as cartas só mostram o texto.
const autoDe = (item) => patreon()?.autoDe?.(item) ?? null
// Textos que o sistema deixou fixos em inglês nos modelos (não passam pela tradução).
const FIXOS = { 'Treasure Hunting': 'Caça ao Tesouro', 'Trait Type': 'Tipo de Traço' }
function traduzirFixos(el) {
  const it = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = it.nextNode(); n; n = it.nextNode()) {
    const t = n.nodeValue.trim()
    if (FIXOS[t]) n.nodeValue = n.nodeValue.replace(t, FIXOS[t])
  }
}

// Aviso no chat de ajuste feito à mão. Cliques seguidos no mesmo recurso viram uma mensagem só.
const pendentes = new Map()
function avisarAjuste(actor, chave, nome, antes, depois) {
  const id = `${actor.id}.${chave}`
  const p = pendentes.get(id)
  if (p) clearTimeout(p.t)
  const ini = p?.antes ?? antes
  const t = setTimeout(() => {
    pendentes.delete(id)
    const quem = game.user.isGM ? 'O Mestre' : game.user.name
    ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<div class="eem-pagina eem-cartao" data-cor="pergaminho"><header><img src="${estado.base}/assets/icones/aperto_mao.svg" alt=""><div><h3>Ajuste manual</h3><small>${foundry.utils.escapeHTML(quem)}</small></div></header><div class="corpo"><p>${foundry.utils.escapeHTML(nome)} foi de ${ini} para <strong>${depois}</strong>.</p></div></div>`,
    })
  }, 1200)
  pendentes.set(id, { t, antes: ini })
}

const usosRestantes = (item) => patreon()?.usosRestantes?.(item) ?? null
const LIMITE_PADRAO = { sessao: 1, sessao2: 2, combate: 1, combate2: 2, cada_sessao: 1 }
const ROTULO_PADRAO = { sessao: 'Uma vez por sessão', sessao2: 'Duas vezes por sessão', combate: 'Uma vez por Combate', combate2: 'Duas vezes por Combate', cada_sessao: 'A cada sessão' }
const LIMITE = new Proxy({}, { get: (_t, k) => patreon()?.LIMITE?.[k] ?? LIMITE_PADRAO[k] })
const ROTULO_USO = new Proxy({}, { get: (_t, k) => patreon()?.ROTULO_USO?.[k] ?? ROTULO_PADRAO[k] })

export const CLASSE_FICHA = 'eem-ilustrada'
const GENERICA = /assets\/tokens\/(ability|perk|quirk|gear)\.webp$/
const ROTULO_TIPO = {
  habilidade: 'Habilidade', profissao: 'Profissão', beneficio: 'Benefício', beneficio_povo: 'Benefício de Povo',
  peculiaridade: 'Peculiaridade', ability: 'Habilidade', perk: 'Benefício', quirk: 'Peculiaridade',
}
const FILTRO_DE = { habilidade: 'hab', ability: 'hab', profissao: 'prof', beneficio: 'ben', beneficio_povo: 'ben', perk: 'ben', peculiaridade: 'pec', quirk: 'pec' }
export const FILTROS = [
  { id: 'todas', nome: 'Todas' }, { id: 'hab', nome: 'Habilidades' }, { id: 'ben', nome: 'Benefícios' },
  { id: 'pec', nome: 'Peculiaridades' }, { id: 'prof', nome: 'Profissão' },
]
const ROTULO_USO_EXTRA = { inicio_sessao: 'Início da sessão' }
// Desenho do dado de Pavor (contorno e linhas internas, viewBox 54×50).
export const DADOS = {
  d4: ['M27 4 L51 45 L3 45 Z', 'M27 4 L27 45 M3 45 L27 30 L51 45'],
  d6: ['M8 8 H46 V44 H8 Z', 'M8 8 L16 4 H50 L46 8 M46 44 L50 40 V4'],
  d8: ['M27 2 L50 25 L27 48 L4 25 Z', 'M4 25 H50 M27 2 L18 25 L27 48 L36 25 Z'],
  d10: ['M27 2 L50 20 L42 44 L12 44 L4 20 Z', 'M27 2 L18 30 L27 36 L36 30 Z M4 20 L18 30 M50 20 L36 30'],
  d12: ['M27 2 L50 17 L44 44 L10 44 L4 17 Z', 'M27 12 L39 21 L35 36 L19 36 L15 21 Z M27 2 V12 M50 17 L39 21 M44 44 L35 36 M10 44 L19 36 M4 17 L15 21'],
}

export const sinal = (v) => ((parseInt(v) || 0) >= 0 ? `+${parseInt(v) || 0}` : `${parseInt(v)}`)
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const chaveIcone = (s) => String(s ?? '').normalize('NFD').replace(/[^\x00-\x7f]/g, '').toLowerCase().replaceAll('*', '').split(/\s+/).filter(Boolean).join(' ')

/** Ícone desenhado para o item, pelo nome (vale também para itens do sistema). */
export function iconeDoItem(item) {
  const m = estado.icones?.[chaveIcone(item?.name)]
  return m ? `${estado.base}/assets/icones/${m}.svg` : null
}

/** Imagem do item no Inventário: a dele, senão o ícone desenhado. */
export const imagemDoItem = (item) => {
  if (item.img && !GENERICA.test(item.img)) return item.img
  const tipo = item.type === 'gear' ? POR_TIPO.find(([re]) => re.test(item.system?.traitType ?? ''))?.[1] ?? 'mochila' : null
  return iconeDoItem(item) ?? (tipo ? `${estado.base}/assets/icones/${tipo}.svg` : item.img)
}
/** Desenho para o equipamento sem ícone próprio, pelo tipo dele. */
const POR_TIPO = [[/shield/i, 'escudo'], [/^armor/, 'armadura'], [/clothing/, 'roupa'], [/bladed/, 'espada'], [/blunt/, 'martelo'], [/polearm/, 'lanca'], [/ranged/, 'arco'], [/flexible/, 'chicote'],
  [/alchem/, 'pocao'], [/consumable/, 'comida'], [/container/, 'saco'], [/tool/, 'chave_inglesa'], [/trinket/, 'amuleto']]
const espacos = (v) => {
  const n = Number(v) || 0
  if (!n) return 'Sem espaço'
  const t = n === 0.5 ? '½' : String(n).replace('.', ',')
  return `${t} ${n > 1 ? 'espaços' : 'espaço'}`
}
const corDo = (v) => ((v ?? 0) > 0 ? 'mais' : (v ?? 0) < 0 ? 'menos' : 'zero')

/** Imagem da carta: a do próprio item, senão o ícone desenhado, senão a arte da classe ou do povo de origem. */
function arteDaCarta(item, dados) {
  if (item.img && !GENERICA.test(item.img)) return item.img
  const icone = iconeDoItem(item)
  if (icone) return icone
  const f = item.flags?.[PATREON] ?? {}
  const classes = dados?.classes ?? []
  const povos = dados?.povos ?? []
  let c = f.classe && classes.find((x) => x.id === f.classe)
  let p = f.povo && povos.find((x) => x.id === f.povo)
  if (!c && !p && item.system?.source) {
    const s = norm(item.system.source)
    c = classes.find((x) => [x.nome, x.nome_en, x.nome_pt].some((n) => n && norm(n) === s))
    p = !c && povos.find((x) => [x.nome, x.nome_en, x.nome_pt].some((n) => n && norm(n) === s))
  }
  return c?.arte ?? p?.arte ?? item.img
}

function origem(item, dados) {
  const f = item.flags?.[PATREON] ?? {}
  if (f.classe) return dados?.classes?.find((x) => x.id === f.classe)?.nome
  if (f.povo) return dados?.povos?.find((x) => x.id === f.povo)?.nome
  if (f.profissao) return dados?.profissoes?.find((x) => x.id === f.profissao)?.nome
  return item.system?.source || ''
}

export function carta(item, dados) {
  const f = item.flags?.[PATREON] ?? {}
  const a = autoDe(item)
  const tipo = f.tipo ?? item.type
  const temAcao = !!a && !a.passivo && !!(a.uso || a.teste || a.ataque || a.rolar || a.tabela || a.condicao_alvo || a.efeito_proprio
    || a.efeitos_alvo || a.runas || a.cura_resultado || a.coragem_temporaria || a.condicao_propria_botao || a.invocar)
  const resta = usosRestantes(item)
  const lim = resta === null ? 0 : LIMITE[a.uso]
  const nivel = f.nivel ?? item.system?.level
  const sub = [ROTULO_TIPO[tipo] ?? item.type, origem(item, dados), item.type === 'ability' && nivel ? `Nível ${nivel}` : null, f.grau ? `Grau ${f.grau}` : null]
  return {
    id: item.id,
    nome: item.name,
    img: arteDaCarta(item, dados),
    sub: sub.filter(Boolean).join(', '),
    filtro: FILTRO_DE[tipo] ?? 'hab',
    uso: a?.uso ? (ROTULO_USO[a.uso] ?? ROTULO_USO_EXTRA[a.uso] ?? a.uso) : (a?.passivo || !temAcao ? 'Passiva' : ''),
    usoAtivo: !!a?.uso,
    texto: item.system?.enrichedDescription ?? item.system?.description ?? '',
    temAcao,
    esgotado: resta === 0,
    pips: Array.from({ length: lim }, (_, i) => ({ cheio: i < resta })),
    escopo: a?.uso?.startsWith('combate') ? 'combate' : 'sessao',
    resta: resta === null ? '' : `${resta}/${lim}`,
    teste: a?.teste ? [a.teste].flat().map((p) => SKILLS[p] ?? p).join(' ou ') : '',
    ataque: !!a?.ataque,
    dica: [a?.teste ? [a.teste].flat().map((p) => SKILLS[p] ?? p).join(' ou ') : (a?.ataque ? 'Ataque' : ''), resta !== null && lim > 1 ? `${resta} de ${lim}` : ''].filter(Boolean).join(', ')
      || (a?.uso ? (ROTULO_USO[a.uso] ?? ROTULO_USO_EXTRA[a.uso] ?? '') : ''),
    volta: a?.uso?.startsWith('combate') ? 'volta no próximo Combate' : 'volta na próxima sessão',
  }
}

/** Condições do sistema (com o nome em português) e se estão ativas no ator. */
export function listaCondicoes(ativos) {
  return (CONFIG.statusEffects ?? []).filter((e) => e.flags?.['land-of-eem-rpg']?.condition || CONDICOES[e.id])
    .map((e) => ({ id: e.id, img: e.img, nome: CONDICOES[e.id] ?? game.i18n.localize(e.name), desc: DESCRICOES[e.id] ?? game.i18n.localize(`EEM.${e.id}Description`), ativo: ativos.has(e.id) }))
}

/** Cria a classe da ficha a partir da ficha de personagem do sistema. */
function criarClasse(Base) {
  return class FichaIlustrada extends comLivro(Base) {
    static DEFAULT_OPTIONS = {
      classes: ['eem-livro', CLASSE_FICHA],
      position: { width: 1200, height: 916 },
      window: { resizable: true, icon: 'fas fa-book-open' },
      actions: {
        eemCoragem: FichaIlustrada.#coragem,
        eemCondicao: FichaIlustrada.#condicao,
        eemUsar: FichaIlustrada.#usar,
        eemFiltro: FichaIlustrada.#filtro,
        eemAbrir: FichaIlustrada.#abrir,
        eemTexto: FichaIlustrada.#texto,
        eemChat: FichaIlustrada.#aoChat,
        eemUso: FichaIlustrada.#ajustarUso,
        eemDevolver: FichaIlustrada.#devolverUso,
        eemMenuCond: function () { this._eemAbrirCond() },
        eemMenuNovo: function (_ev, alvo) { const m = alvo.parentElement.querySelector('.eem-menu'); m.hidden = !m.hidden },
        eemVestir: FichaIlustrada.#vestir,
        eemGaveta: FichaIlustrada.#gaveta,
        addItem: FichaIlustrada.#adicionarItem,
        eemPM: FichaIlustrada.#ganharPM,
        eemNivel: function () { patreon()?.subirNivel?.(this.document) },
      },
    }

    static PARTS = {
      cabecalho: { template: tpl('ficha/cabecalho.hbs'), templates: [tpl('condicoes.hbs')] },
      vitais: { template: tpl('vitais.hbs') },
      lateral: { template: tpl('ficha/lateral.hbs'), scrollable: [''] },
      habilidades: { template: tpl('ficha/habilidades.hbs'), scrollable: [''] },
      inventory: { template: tpl('ficha/inventario.hbs'), scrollable: [''] },
      notes: { template: 'systems/land-of-eem-rpg/templates/sheets/player/v2/notes_tab.hbs', scrollable: [''] },
      effects: { template: 'systems/land-of-eem-rpg/templates/sheets/player/v2/effects_tab.hbs', scrollable: [''] },
      rodape: { template: tpl('ficha/rodape.hbs') },
      tabs: { template: tpl('ficha/abas.hbs') },
    }

    static TABS = {
      sheet: {
        tabs: [
          { id: 'habilidades', group: 'sheet', label: 'Habilidades' },
          { id: 'inventory', group: 'sheet', label: 'Inventário' },
          { id: 'notes', group: 'sheet', label: 'História' },
        ],
        initial: 'habilidades',
      },
    }

    _eemFiltro = 'todas'

    async _prepareContext(options) {
      const ctx = await super._prepareContext(options)
      const s = this.document.system
      const p = patreon()
      const dados = p?.dados
      const itens = [...(ctx.abilities ?? []), ...(ctx.perks ?? []), ...(ctx.quirks ?? [])]
      const cartas = itens.map((i) => carta(i, dados))
      const contagem = Object.fromEntries(FILTROS.map((f) => [f.id, f.id === 'todas' ? cartas.length : cartas.filter((c) => c.filtro === f.id).length]))
      const cmax = Math.max(1, s.courage?.max ?? 1)
      const cval = s.courage?.value ?? 0
      const qmax = Math.max(0, s.qp?.max ?? 0)
      const qval = s.qp?.value ?? 0
      const ativos = this.document.statuses
      const dado = DADOS[s.dreadDie] ?? DADOS.d4
      const nivel0 = !!p?.classeDoAtor && !p.classeDoAtor(this.document)
      const proximo = nivel0 ? 1 : (s.level ?? 1) + 1
      const custoXp = CUSTO_XP[proximo] ?? 0
      this._eemFitas(ctx.tabs)
      ctx.eem = {
        base: estado.base,
        cartas,
        prontas: cartas.filter((c) => c.temAcao && !c.esgotado),
        usadas: cartas.filter((c) => c.temAcao && c.esgotado),
        sempre: cartas.filter((c) => !c.temAcao),
        inv: this._eemInventario(ctx),
        menuCond: this._eemMenuCond,
        condSistema: true,
        condTexto: s.conditions ?? [],
        temCoragem: true,
        temDefesa: true,
        filtros: FILTROS.filter((f) => f.id === 'todas' || contagem[f.id]).map((f) => ({ ...f, n: contagem[f.id], sel: f.id === this._eemFiltro })),
        filtro: this._eemFiltro,
        coragemPct: `${Math.round(Math.clamp(cval / cmax, 0, 1) * 100)}%`,
        pm: { moedas: Array.from({ length: Math.max(qmax, qval) }, (_, i) => ({ n: i + 1, cheio: i < qval })), faltam: qval < qmax },
        condicoes: listaCondicoes(ativos),
        dadoPavor: { contorno: dado[0], linhas: dado[1] },
        pavorTexto: [s.dreadDie, s.dreadMod ? `${s.dreadMod > 0 ? '+' : '−'}${Math.abs(s.dreadMod)}` : ''].join(''),
        ataque: sinal(s.attack),
        defesa: sinal(s.defense),
        atributos: Object.entries(ATRIBUTOS).map(([id, at]) => ({
          id, nome: at.nome,
          sinal: sinal(s.attributes?.[id]),
          fonte: ctx.source?.attributes?.[id] ?? 0,
          pericias: at.pericias.map((p) => ({ id: p, nome: SKILLS[p], valor: sinal(s.skills?.[p]), cor: corDo(s.skills?.[p]), fonte: ctx.source?.skills?.[p] ?? 0 })),
        })),
        linha: [s.class, s.folk, s.homeland].filter(Boolean).join(', '),
        patreon: !!p?.subirNivel,
        nivel0,
        proximo,
        custoXp,
        podeSubir: nivel0 || (!!custoXp && (s.xp ?? 0) >= custoXp),
        botoes: this.document.isOwner,
      }
      return ctx
    }

    /** Linhas do Inventário, Moedas e Componentes. */
    _eemInventario(ctx) {
      const s = this.document.system
      const linha = (i) => ({
        id: i.id, nome: i.name, img: imagemDoItem(i), vestido: !!i.system.worn,
        sub: [rotulo(i.system.traitType), rotulo(i.system.cost)].filter(Boolean).join(', '),
        espacos: espacos(i.system.slots), uso: i.system.usage || '',
        desc: i.system.description ? (i.system.enrichedDescription ?? i.system.description) : '',
        aberta: this._eemGavetas.has(i.id),
      })
      const max = Math.max(1, s.inventory?.max ?? 1)
      const val = s.inventory?.value ?? 0
      return {
        pct: `${Math.round(Math.clamp(val / max, 0, 1) * 100)}%`,
        cheio: val > max,
        caca: sinal(s.treasureHunting),
        listas: [
          { id: 'worn', nome: 'Equipados', itens: (ctx.wornGear ?? []).map(linha) },
          { id: 'carried', nome: 'Mochila', itens: (ctx.carriedGear ?? []).map(linha) },
        ],
        moedas: Object.entries(ctx.config?.coins ?? {}).map(([id, dado]) => ({ id, dado, nome: game.i18n.localize(`EEM.${id}`), valor: s.coins?.[id] ?? 0 })),
        componentes: (ctx.system.components ?? []).map((c) => ({ id: c.id, nome: c.name, img: imagemDoItem(c), qtd: c.system.quantity ?? 0 })),
      }
    }

    _eemGavetas = new Set()

    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options)
      context.tab = context.tabs?.[partId] ?? { id: partId, group: 'sheet', cssClass: 'eem-oculta' }
      return context
    }

    async _onRender(context, options) {
      await super._onRender(context, options)
      this.#aplicarFiltro()
      this.#medirTextos()
      traduzirFixos(this.element)
      // O sistema só põe moldura em Ideais, Defeitos e Notas; Biografia, Missão Pessoal e Relacionamentos ficavam brancos.
      this.element.querySelectorAll('.player-notes prose-mirror').forEach((pm) => {
        const caixa = pm.closest('.player-notes .flexcol > div, .player-notes .flexrow > div')
        if (caixa && !caixa.classList.contains('flexrow')) caixa.classList.add('bordered')
      })
    }

    /** Texto que já cabe inteiro não precisa do esmaecido nem do clique para abrir. */
    #medirTextos() {
      this.element.querySelectorAll('.eem-carta-txt').forEach((t) => { if (t.clientHeight) t.classList.toggle('cabe', t.scrollHeight <= t.clientHeight + 2) })
    }

    changeTab(...args) {
      super.changeTab(...args)
      if (this.element) this.#medirTextos()
    }

    #aplicarFiltro() {
      const grade = this.element.querySelector('.eem-cartas-todas')
      if (!grade) return
      grade.dataset.filtro = this._eemFiltro
      this.element.querySelectorAll('[data-action="eemFiltro"]').forEach((b) => b.classList.toggle('sel', b.dataset.filtro === this._eemFiltro))
    }

    static async #coragem(event, target) {
      event.preventDefault()
      const c = this.document.system.courage
      const delta = parseInt(target.dataset.delta) * (event.shiftKey ? 5 : 1)
      const antes = c.value ?? 0
      const depois = Math.clamp(antes + delta, 0, c.max ?? 99)
      if (depois === antes) return
      await this.document.update({ 'system.courage.value': depois })
      avisarAjuste(this.document, 'coragem', 'Coragem', antes, `${depois}/${c.max ?? '?'}`)
    }

    static async #condicao(event, target) {
      event.preventDefault()
      await this.document.toggleStatusEffect(target.dataset.status)
    }

    /** Equipamento: pergunta se cria um novo ou pega do compêndio. Os outros tipos, como o sistema faz. */
    static async #adicionarItem(event, target) {
      event.preventDefault()
      const { itemType: tipo = 'gear', itemList, list } = target.dataset
      if (tipo === 'gear') return adicionarEquipamento(this.document, itemList ?? list ?? 'carried')
      if (!this.document.isOwner) return ui.notifications.warn(game.i18n.localize('EEM.notPermitted'))
      const [item] = await this.document.createEmbeddedDocuments('Item', [{ name: game.i18n.format('EEM.newItem', { type: game.i18n.localize(`TYPES.Item.${tipo}`) }), type: tipo }])
      item?.sheet.render(true)
    }

    static async #usar(event, target) {
      event.preventDefault()
      const item = this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)
      if (item) await patreon()?.usarItem?.(item, { event })
    }

    static async #vestir(event, target) {
      event.preventDefault()
      const item = this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)
      await item?.update({ 'system.worn': !item.system.worn })
    }

    /** Abre e fecha a descrição de um item do Inventário. */
    static #gaveta(event, target) {
      event.preventDefault()
      const linha = target.closest('[data-item-id]')
      const g = linha?.querySelector('.eem-gaveta')
      if (!g) return
      g.hidden = !g.hidden
      this._eemGavetas[g.hidden ? 'delete' : 'add'](linha.dataset.itemId)
    }

    static #filtro(event, target) {
      event.preventDefault()
      this._eemFiltro = target.dataset.filtro
      this.#aplicarFiltro()
    }

    static #abrir(event, target) {
      event.preventDefault()
      this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)?.sheet?.render({ force: true })
    }

    /** Mostra a Habilidade/Benefício/Peculiaridade no chat com o cartão do sistema (respeita o modo de rolagem). */
    static async #aoChat(event, target) {
      event.preventDefault()
      const item = this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)
      if (!item) return
      const esc = foundry.utils.escapeHTML
      const img = item.type === 'gear' || item.type === 'component' ? imagemDoItem(item) : arteDaCarta(item, patreon()?.dados)
      const content = `<div class="eem-pagina eem-cartao" data-cor="pergaminho"><header><img src="${esc(img)}" alt=""><div><h3>${esc(item.name)}</h3><small>${esc(this.document.name)}</small></div></header><div class="corpo">${item.system.description || '<p>Sem descrição.</p>'}</div></div>`
      const dados = { speaker: ChatMessage.getSpeaker({ actor: this.document }), content }
      for (const [k, f] of [['messageMode', 'applyMode'], ['rollMode', 'applyRollMode']]) {
        if (typeof ChatMessage[f] !== 'function') continue
        try { ChatMessage[f](dados, game.settings.get('core', k)); break } catch { /* outro nome nesta versão */ }
      }
      await ChatMessage.create(dados)
    }

    static #texto(event, target) {
      if (event.target.closest('a, button')) return
      target.closest('.eem-carta-txt')?.classList.toggle('aberta')
    }

    static async #ganharPM(event, _t) {
      event.preventDefault()
      const qp = this.document.system.qp
      const antes = qp.value ?? 0
      const depois = Math.min(antes + 1, qp.max ?? 99)
      if (depois === antes) return
      await this.document.update({ 'system.qp.value': depois })
      avisarAjuste(this.document, 'pm', 'Pontos de Missão', antes, `${depois}/${qp.max ?? '?'}`)
    }

    /**
     * Ajuste à mão dos usos de uma Habilidade (ex.: o jogador clicou em Usar sem querer).
     * Clicar numa bolinha cheia deixa só as anteriores cheias; numa vazia, enche até ela.
     */
    static async #devolverUso(event, target) {
      event.preventDefault()
      const item = this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)
      const lim = item ? LIMITE[autoDe(item)?.uso] : 0
      if (lim) await this.#gravarUsos(item, lim, Math.min(lim, (usosRestantes(item) ?? 0) + 1))
    }

    static async #ajustarUso(event, target) {
      event.preventDefault()
      const item = this.document.items.get(target.closest('[data-item-id]')?.dataset.itemId)
      const lim = target.parentElement.querySelectorAll('.eem-pip').length
      if (!item || !lim) return
      const i = Number(target.dataset.i)
      await this.#gravarUsos(item, lim, target.classList.contains('cheio') ? i : i + 1)
    }

    async #gravarUsos(item, lim, nova) {
      const resta = usosRestantes(item) ?? 0
      if (nova === resta) return
      const k = autoDe(item)?.uso?.startsWith('combate') ? 'combate' : 'sessao'
      const usos = foundry.utils.deepClone(item.flags?.[PATREON]?.usos ?? {})
      usos[k] = Math.max(0, lim - nova)
      await item.update({ [`flags.${PATREON}.usos`]: usos })
      avisarAjuste(this.document, `uso.${item.id}`, item.name, `${resta}/${lim}`, `${nova}/${lim} usos`)
    }
  }
}

let registrada = null
/** Registra a ficha ilustrada como opção de ficha para personagens. */
export function registrarFicha(makeDefault = false) {
  if (registrada) return registrada
  const lista = CONFIG.Actor.sheetClasses?.player ?? {}
  const Base = lista['land-of-eem-rpg.LandOfEemPlayerSheetV2']?.cls ?? Object.values(lista).find((e) => e?.cls?.name === 'LandOfEemPlayerSheetV2')?.cls
  if (!Base) return null // na v14 as fichas registradas no init só entram em CONFIG depois; tentamos de novo no setup/ready
  registrada = criarClasse(Base)
  foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, ID, registrada, {
    types: ['player'], makeDefault, label: 'Ficha ilustrada (Eem)',
  })
  return registrada
}
