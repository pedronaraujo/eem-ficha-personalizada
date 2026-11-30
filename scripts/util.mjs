// Constantes e acesso opcional ao módulo eem-patreon (automação, criação e subida de nível).
export const ID = 'eem-ficha-personalizada'
export const PATREON = 'eem-patreon'

/** Estado global: caminho base (muda no modo de teste) e os ícones desenhados. */
export const estado = { base: `modules/${ID}`, icones: {}, dev: false }
export const tpl = (nome) => `modules/${ID}/templates/${nome}`
export const TEMPLATES = ['ficha/lateral.hbs', 'ficha/cabecalho.hbs', 'ficha/abas.hbs', 'ficha/habilidades.hbs', 'ficha/pericias.hbs', 'ficha/rodape.hbs',
  'ficha-adv/lateral.hbs', 'ficha-adv/cabecalho.hbs', 'ficha-adv/secoes.hbs']

/** API do módulo do Patreon, se estiver ativo (botão Usar, Subir de Nível, arte das classes). */
export function patreon() {
  const m = game.modules.get(PATREON)
  return m?.active ? (m.api ?? globalThis.EemPatreon ?? null) : null
}

export const SKILLS = {
  charm: 'Charme', inspire: 'Inspirar', mettle: 'Brio', perception: 'Percepção',
  athletics: 'Atletismo', intimidate: 'Intimidação', might: 'Potência', vitality: 'Vitalidade',
  nimbleness: 'Agilidade', search: 'Busca', sneak: 'Furtividade', trickery: 'Trapaça',
  lore: 'Conhecimento', realms: 'Terras', tinker: 'Gambiarra', wilderness: 'Sobrevivência',
  treasurehunting: 'Caça ao Tesouro',
}
export const ATRIBUTOS = {
  vim: { nome: 'Tino', pericias: ['charm', 'inspire', 'mettle', 'perception'] },
  vigor: { nome: 'Vigor', pericias: ['athletics', 'intimidate', 'might', 'vitality'] },
  knack: { nome: 'Pujança', pericias: ['nimbleness', 'search', 'sneak', 'trickery'] },
  knowhow: { nome: 'Saber', pericias: ['lore', 'realms', 'tinker', 'wilderness'] },
}
export const CONDICOES = {
  frightened: 'Apavorado', stunned: 'Atordoado', tired: 'Cansado', blinded: 'Cego', ensorcelled: 'Enfeitiçado',
  weakened: 'Enfraquecido', engulfed: 'Engolfado', entangled: 'Enredado', poisoned: 'Envenenado', wounded: 'Ferido',
  unconscious: 'Inconsciente', slowed: 'Lento', paralyzed: 'Paralisado', prone: 'Prostrado', burning: 'Queimando',
  bleeding: 'Sangrando', deafened: 'Surdo', overburdened: 'Sobrecarregado', ongoingDread: 'Pavor Contínuo',
}
