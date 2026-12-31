# Land of Eem — Fichas Personalizadas

Módulo de Foundry VTT (v14) para o sistema **Land of Eem (Unofficial)** com fichas ilustradas de personagens e adversários, no traço das ilustrações do jogo: cada ficha é um cenário das Mucklands com o personagem de corpo inteiro, as Perícias em placas de encruzilhada e as abas como lugares numa trilha.

## Instalação

Em **Instalar Módulo**, cole o manifesto:

```
https://raw.githubusercontent.com/pedronaraujo/eem-ficha-personalizada/main/module.json
```

Ative o módulo no mundo.

## Configurações

Em **Configurações → Configurar Módulos → Land of Eem — Fichas Personalizadas**:

- **Ficha ilustrada como padrão para personagens** (ligado por padrão)
- **Ficha ilustrada como padrão para adversários** (ligado por padrão)

Ligado, a ficha ilustrada vira a ficha padrão do mundo para aquele tipo de ator. Desligado, volta a ficha do sistema. Cada ator ainda pode usar outra ficha pelo botão de configuração da ficha, no topo da janela (**Ficha ilustrada (Eem)** ou a do sistema).

## Fundo da ficha

O botão **Fundo**, no topo da janela, abre dez cenários: Tocos roxos, Bosque de cogumelos, Colinas do castelo, Costa do farol, Acampamento, Vila na neve, Penhasco ao pôr do sol, Pântano, Caverna de cristal e Terra das brasas.

Quem é dono da ficha escolhe, e a escolha vale para aquele ator (fica em `flags.eem-ficha-personalizada.cenario`, e todos veem o mesmo fundo). Sem escolha, cada tipo tem o seu: personagem nos Tocos roxos, Bicho no Penhasco, Criatura no Pântano, Rastejante na Caverna, Herói no Castelo e Demônio nas Brasas. O módulo **Land of Eem HUD** usa o mesmo fundo.

A arte do ator fica melhor com fundo transparente. Imagem com fundo aparece numa moldura.

## No celular

Com o celular em pé, a ficha ocupa a tela toda em uma coluna, com a letra em tamanho de leitura. As placas de Perícias viram o primeiro lugar da trilha (na ficha de adversário, **Resumo** mostra a arte e as Vulnerabilidades). Com o celular deitado, a ficha inteira rola.

## Ficha de personagem

O topo traz nome, Nível, condições, Coragem (− e +), Ataque, Dado de Pavor, Defesa, Bloqueio e Pontos de Missão. As Perícias ficam sempre à vista nas placas (clique para rolar), ao lado dos lugares **Habilidades**, **Inventário**, **História** e **Efeitos**.

- **Habilidades:** separadas em Prontas para usar, Já usadas (com Devolver uso) e Sempre valendo.
- **Inventário:** Equipar e Guardar num clique. O botão **+** abre uma janela única para procurar nos compêndios ou criar um item.
- **+ Condição** abre as condições do sistema e liga ou desliga cada uma.
- **Editar**, no topo da janela, libera os campos.

Com o módulo **eem-patreon** ativo, as cartas com automação ganham o botão **Usar** e os marcadores de uso, e o cabeçalho ganha **Subir de Nível** (ou "Subir para o Nível 1", que abre a criação de personagem). Sem ele, a ficha funciona normalmente e as cartas mostram só o texto.

## Ficha de adversário

A descrição no formato do Bestiário (`eem-bestiario-ptbr`) é separada em abas:

- **Combate:** Habilidades com ícone, frequência e botões Atacar e Mostrar no chat, mais Vulnerabilidades e Como luta.
- **Sobre:** história, Social, Vitória, Derrota e Manufatura.

Nos textos de Habilidade, dados como 1d4+1 viram botões de rolagem. As condições em MAIÚSCULAS aplicam a condição nos alvos marcados; sem alvo, mostram a regra no chat. A aba **Texto** é o editor da descrição do sistema.

## Créditos

- Cenários (`assets/cenarios`), peças (`assets/arte`), lugares da trilha (`assets/abas`) e desenhos dos itens (`assets/desenhos`) foram feitos para este módulo. O desenho de cada item vem do nome dele, por `data/icones.json`. Os medalhões antigos seguem em `assets/icones`, porque itens já salvos apontam para eles.
- Fontes Sancreek, IM Fell DW Pica, Londrina Solid e Jost (SIL Open Font License, em `assets/fontes`). Sansita e Alegreya Sans seguem nos diálogos e nas mensagens do chat.
- `styles/eem-cena.css` é o mesmo arquivo no Land of Eem HUD. Ao mudar um, copie para o outro, junto com a arte que ele usa.

Teste ao vivo sem reinstalar: `const m = await import('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>/scripts/main.mjs'); m.devBoot('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>')`.
