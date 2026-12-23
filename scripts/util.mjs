// Constantes e acesso opcional ao módulo eem-patreon (automação, criação e subida de nível).
export const ID = 'eem-ficha-personalizada'
export const PATREON = 'eem-patreon'

/** Estado global: caminho base (muda no modo de teste) e os ícones desenhados. */
export const estado = { base: `modules/${ID}`, icones: {}, dev: false }
export const tpl = (nome) => `modules/${ID}/templates/${nome}`
/** XP para chegar a cada Nível (Livro Básico). */
export const CUSTO_XP = { 2: 4, 3: 8, 4: 12, 5: 16, 6: 20, 7: 25, 8: 35, 9: 45, 10: 60 }
export const TEMPLATES = ['condicoes.hbs', 'vitais.hbs', 'ficha/lateral.hbs', 'ficha/cabecalho.hbs', 'ficha/abas.hbs', 'ficha/habilidades.hbs', 'ficha/inventario.hbs', 'ficha/rodape.hbs',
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

/** Descrição das Condições, do Livro Básico em português (cap. 4, págs. 136–137). */
export const DESCRICOES = {
  blinded: 'Um alvo Cego não consegue ver claramente e sofre +2 na Defesa e Desvantagem em Ataques. Ele também não pode fazer Testes que exijam visão. Dura por 1d4 horas, exceto se especificado o contrário.',
  ensorcelled: 'Alvos Enfeitiçados estão sob controle mental e perdem sua própria Ação e Movimento a cada rodada (em vez disso, quem os controla diz o que fazer). Eles fazem um Teste de Brio a cada rodada. Com um resultado 9+ ou após sofrer 10+ de Pavor, o encantamento é quebrado.',
  weakened: 'Alvos Enfraquecidos sofrem –1 em todas as Perícias de Vigor, Ataques e rolagens de Pavor. Dura até se alimentar bem (2 refeições ou Rações em um dia).',
  engulfed: 'Quando um alvo é Engolfado, parte ou todo o seu corpo é coberto ou engolido e ele não pode se mover até escapar.<ul><li>Em seu turno, ele pode fazer um Teste de Potência ou Agilidade para escapar. Um aliado também pode tentar libertar o alvo com um Teste de Potência.</li><li>Um alvo Engolfado sofre 1d6 de Pavor Contínuo. Após 3 rodadas consecutivas, ele é automaticamente Derrotado.</li><li>Um alvo Derrotado que recupera a consciência e a Coragem enquanto ainda estiver Engolfado sofre imediatamente Pavor Contínuo.</li><li>Um alvo que falhar em Desafiar a Morte enquanto Engolfado é comido, afogado ou equivalente.</li></ul>',
  frightened: 'Um alvo Apavorado sofre –1 em todos os Testes até escapar da fonte de seu medo e recuperar a compostura.',
  stunned: 'Alvos Atordoados perdem sua próxima Ação e falham automaticamente em seu próximo Teste de Iniciativa.',
  tired: 'Um alvo Cansado sofre –1 de penalidade em Testes de Perícia até fazer um Descanso Longo.',
  entangled: 'Alvos Enredados sofrem +2 na Defesa, não podem se mover até se libertarem e só podem atacar Adversários em Curta distância.<ul><li>Em seu turno, ele pode fazer um Teste de Potência ou Agilidade para escapar. Um aliado também pode tentar libertar o alvo com um Teste de Potência.</li><li>Certos Adversários causam Pavor Contínuo para alvos Enredados.</li></ul>',
  paralyzed: 'Alvos Paralisados são incapazes de se mover ou agir por pelo menos uma rodada. A partir da rodada seguinte à primeira, o alvo deve fazer um Teste de Vitalidade com resultado 9+ para recobrar os sentidos.',
  poisoned: 'Alvos Envenenados sofrem Desvantagem em todos os Testes de Perícias Físicas e 1 ponto de Pavor Contínuo por rodada, até a Coragem cair a 1 ou menos. Dura até ser curado por um antídoto, um Gnomo de alto nível ou uma Bruxa.',
  wounded: 'Alvos Feridos sofrem –1 em todas as rolagens. Ferimentos persistem a menos que sejam curados por ajuda médica real, magia ou Recuperação (pág. 141).',
  unconscious: 'Alvos Inconscientes estão Prostrados, não estão acordados e ficam completamente alheios ao que ocorre em seus arredores. Exceto se especificado o contrário, acordam em 1d4 rodadas. Um aliado pode usar uma Ação para acordar um PJ Inconsciente.',
  slowed: 'Alvos Lentos estão mancos e não podem correr. Movem-se com metade da Velocidade (precisam usar 2 Movimentos por faixa de distância) e sofrem Defesa +1. Também sofrem Desvantagem em Testes de Movimento e Viagem.',
  ongoingDread: 'Um alvo sofrendo Pavor Contínuo sofre uma quantidade específica de Pavor a cada rodada.',
  prone: 'Alvos Prostrados estão deitados no chão em uma posição comprometedora. Eles sofrem Desvantagem, e atacantes têm Vantagem contra eles. Precisam usar um Movimento para se levantar.',
  burning: 'Um alvo Queimando sofre 1d6 de Pavor Contínuo por 1d6 rodadas ou até que ele ou um aliado use uma Ação para apagar as chamas.',
  bleeding: 'Alvos Sangrando sofrem 1 Pavor Contínuo para cada rodada que estiverem Sangrando. Na primeira rodada, sofrem 1 Pavor; na segunda, 2; na terceira, 3 e assim por diante. Dura até ser cuidado por um aliado (Teste de Sobrevivência ou Gambiarra) ou até ser Derrotado (sofre automaticamente um Ferimento e encerra o Sangramento).',
  overburdened: 'Um alvo Sobrecarregado está carregando peso demais em seu Inventário. Ele sofre +1 na Defesa e Desvantagem em Testes de Movimento e Viagem. Se isso continuar por mais de 1 Turno de Viagem, ele fica Cansado.',
  deafened: 'Um alvo Surdo não consegue ouvir bem ou não ouve nada e sofre Desvantagem em Testes de Percepção e Busca. Ele também não se beneficia de Habilidades que exijam audição. Dura por 1d4 horas, exceto se especificado o contrário.',
}

/** Troca o texto das Condições do sistema (EEM.<id>Description) pelo do Livro Básico em português, em todo o Foundry. */
export function traduzirCondicoes() {
  const t = game.i18n?.translations
  if (!t) return
  t.EEM ??= {}
  for (const [id, txt] of Object.entries(DESCRICOES)) {
    t.EEM[`${id}Description`] = txt.includes('<ul>') ? `<p>${txt.replace('<ul>', '</p><ul>')}` : `<p>${txt}</p>`
  }
}
