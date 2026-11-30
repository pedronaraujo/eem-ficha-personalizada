# Land of Eem — Fichas Personalizadas

Módulo de Foundry VTT (v14) para o sistema **Land of Eem (Unofficial)** com a ficha ilustrada, em pergaminho, de personagens e adversários.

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

## Ficha de personagem

Retrato, barra de Coragem com Perder e Curar, Dado de Pavor, Bloqueio, Defesa e Ataque desenhados, Pontos de Missão em moedas, condições com os ícones do sistema, e Habilidades, Benefícios e Peculiaridades em cartas com filtro. A chave de edição do sistema continua no canto das abas.

Com o módulo **eem-patreon** ativo, as cartas com automação ganham o botão **Usar** e os marcadores de uso, e o cabeçalho ganha **Subir de Nível** (ou "Subir para o Nível 1", que abre a criação de personagem). Sem ele, a ficha funciona normalmente e as cartas mostram só o texto.

## Ficha de adversário

Retrato, faixa do tipo com cor própria (Criatura verde, Bicho terracota, Rastejante roxo, Herói azul, Demônio vermelho), Classe em losangos, Nível, Negociar ou Domar, palavras-chave, Coragem com Perder, Curar e Rolar, e Ataque, Dado de Pavor e Brio com botão de rolagem.

A descrição no formato do Bestiário (`eem-bestiario-ptbr`) é separada em abas:

- **Combate:** Habilidades em cartas com ícone, frequência e botões Atacar e Ao chat, mais Vulnerabilidades e Combate.
- **Social:** Social, Vitória e Derrota.
- **Sobre:** história e Manufatura.

Nos textos de Habilidade, dados como 1d4+1 viram botões de rolagem. As condições em MAIÚSCULAS aplicam a condição nos alvos marcados; sem alvo, mostram a regra no chat. A aba **Texto** é o editor da descrição do sistema.

## Créditos

- Os ícones desenhados ficam em `assets/icones`, ligados ao nome do item por `data/icones.json`. Eles são gerados pelas ferramentas do módulo eem-patreon (`tools/icones`).
- Fontes Alegreya (SIL Open Font License, `assets/fontes/OFL.txt`).
- A faixa do acampamento no rodapé é arte feita para esta mesa.

Teste ao vivo sem reinstalar: `const m = await import('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>/scripts/main.mjs'); m.devBoot('https://cdn.jsdelivr.net/gh/pedronaraujo/eem-ficha-personalizada@<commit>')`.
