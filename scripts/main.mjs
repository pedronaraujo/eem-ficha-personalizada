// Land of Eem — Fichas Personalizadas: ficha ilustrada de personagem e de adversário.
import { adicionarEquipamento } from './equipamento.mjs'
import { ID, estado, tpl, TEMPLATES, traduzirCondicoes } from './util.mjs'
import { traduzirSistema } from './traducao.mjs'
import { registrarFicha, CLASSE_FICHA, iconeDoItem, imagemDoItem } from './ficha.mjs'
import { registrarFichaAdversario } from './ficha-adversario.mjs'
import { CENARIOS, cenarioDe } from './cenarios.mjs'

const SISTEMA = 'land-of-eem-rpg'
/** tipo de ator -> [configuração, id da nossa ficha, id da ficha do sistema] */
const FICHAS = {
  player: ['padraoPersonagem', `${ID}.FichaIlustrada`, `${SISTEMA}.LandOfEemPlayerSheetV2`],
  adversary: ['padraoAdversario', `${ID}.FichaAdversarioIlustrada`, `${SISTEMA}.LandOfEemAdversarySheetV2`],
}

const cfg = (k) => { try { return game.settings.get(ID, k) } catch { return false } }

/** Guarda a escolha como ficha padrão do mundo (a mesma configuração que o diálogo "Configurar Ficha" altera). */
async function aplicarPadrao(tipo) {
  if (!game.user?.isGM) return
  const [chave, nossa, doSistema] = FICHAS[tipo]
  const alvo = cfg(chave) ? nossa : doSistema
  const atual = foundry.utils.deepClone(game.settings.get('core', 'sheetClasses') ?? {})
  const agora = atual.Actor?.[tipo]
  // Desligado e o padrão é outra ficha qualquer (escolhida à mão): não mexe.
  if (agora === alvo || (!cfg(chave) && agora && agora !== nossa)) return
  atual.Actor ??= {}
  atual.Actor[tipo] = alvo
  await game.settings.set('core', 'sheetClasses', atual)
}

// A v14 só preenche CONFIG.Actor.sheetClasses depois do init: as fichas são registradas quando as do sistema aparecem.
function registrarFichas(ultimaTentativa = false) {
  const ok = [registrarFicha(cfg('padraoPersonagem')), registrarFichaAdversario(cfg('padraoAdversario'))]
  if (ultimaTentativa && ok.some((x) => !x)) console.warn(`${ID} | ficha do sistema não encontrada; ficha ilustrada não registrada.`)
  return ok
}

async function carregarIcones() {
  try {
    let txt = await (await fetch(`${estado.base}/data/icones.json`)).text()
    estado.icones = JSON.parse(txt)
  } catch (err) { estado.icones = {}; console.warn(ID, err) }
}

const api = { registrarFicha, registrarFichaAdversario, aplicarPadrao, CLASSE_FICHA, adicionarEquipamento, iconeDoItem, imagemDoItem, CENARIOS, cenarioDe }
globalThis.EemFicha = api

Hooks.once('init', () => {
  game.modules.get(ID).api = api
  const opcao = (chave, nome, tipo) => game.settings.register(ID, chave, {
    name: nome,
    hint: `Usa a ficha ilustrada como ficha padrão de ${tipo} neste mundo. Desligado, volta para a ficha do sistema. Cada ficha ainda pode ser trocada em "Configurar Ficha".`,
    scope: 'world', config: true, type: Boolean, default: true,
    onChange: () => aplicarPadrao(chave === 'padraoPersonagem' ? 'player' : 'adversary'),
  })
  opcao('padraoPersonagem', 'Ficha ilustrada como padrão para personagens', 'personagem')
  opcao('padraoAdversario', 'Ficha ilustrada como padrão para adversários', 'adversário')
  game.settings.register(ID, 'traduzirSistema', {
    name: 'Textos do sistema em português',
    hint: 'Traduz os textos do sistema Land of Eem que ainda estão em inglês (Inventário, Notas, Efeitos, Conflito, tipos de item...), com os termos do Livro Básico em português.',
    scope: 'world', config: true, type: Boolean, default: true, requiresReload: true,
  })
  registrarFichas()
  carregarIcones()
})

Hooks.once('setup', () => registrarFichas())
// Textos do sistema e das Condições em português (tooltip, chat e ficha do sistema também).
Hooks.once('i18nInit', () => {
  let traduzir = true
  try { traduzir = game.settings.get(ID, 'traduzirSistema') } catch { /* configuração ainda não carregada */ }
  if (traduzir) traduzirSistema()
  traduzirCondicoes()
})

Hooks.once('ready', async () => {
  registrarFichas(true)
  if (game.user.isGM) for (const tipo of Object.keys(FICHAS)) await aplicarPadrao(tipo)
})

/** Recarrega templates, estilo e ícones de um commit sem reinstalar (teste ao vivo). */
export async function devBoot(base) {
  estado.base = base
  estado.dev = true
  for (const n of TEMPLATES) {
    const txt = await (await fetch(`${base}/templates/${n}`)).text()
    Handlebars.registerPartial(tpl(n), Handlebars.compile(txt))
  }
  for (const n of ['eem-livro', 'eem-cena', 'ficha']) {
    if (document.querySelector(`#${ID}-${n}`)) continue
    const l = document.createElement('link'); l.id = `${ID}-${n}`; l.rel = 'stylesheet'; l.href = `${base}/styles/${n}.css`
    document.head.append(l)
  }
  await carregarIcones()
  registrarFichas(true)
  ui.notifications.info(`${ID}: código carregado de ${base}`)
  return api
}
