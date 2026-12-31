// Cenários de fundo da ficha: a escolha fica guardada no próprio ator, e o HUD (land-of-eem-hud) lê a mesma marca.
import { ID, estado } from './util.mjs'

export const CENARIOS = [
  { id: 'tocos', nome: 'Tocos roxos' }, { id: 'bosque', nome: 'Bosque de cogumelos' }, { id: 'castelo', nome: 'Colinas do castelo' }, { id: 'costa', nome: 'Costa do farol' },
  { id: 'acampamento', nome: 'Acampamento' }, { id: 'neve', nome: 'Vila na neve' }, { id: 'penhasco', nome: 'Penhasco ao pôr do sol' }, { id: 'pantano', nome: 'Pântano' },
  { id: 'subterra', nome: 'Caverna de cristal' }, { id: 'brasas', nome: 'Terra das brasas' },
]
const POR_TIPO = { critter: 'penhasco', creature: 'pantano', creeper: 'subterra', hero: 'castelo', fiend: 'brasas' }

/** Fundo do ator: o escolhido, senão o do tipo dele. */
export function cenarioDe(actor) {
  const escolhido = actor?.flags?.[ID]?.cenario
  if (CENARIOS.some((c) => c.id === escolhido)) return escolhido
  return (actor?.type === 'adversary' && POR_TIPO[actor.system?.type || 'creature']) || 'tocos'
}

export const imagemDoCenario = (id, mini = false) => `${estado.base}/assets/cenarios/${mini ? 'mini/' : ''}${id}.webp`
