# Neron Workshop

[Modelos de respostas · Open WebUI / NeronOS](../responses/README.md) (EN)

[English](../README.md) · [Русский](ru.md) · [Español](es.md) · **Português (Brasil)** · [Français](fr.md) · [Deutsch](de.md) · [简体中文](zh-CN.md) · [日本語](ja.md)

Transforme o Neron Home em uma quadra de basquete, procure estrelas com seu mascote ou conte as repetições do treino. Cada predefinição abre uma cópia temporária de uma área de trabalho com papel de parede e widgets próprios. Ao encerrar o cenário, você volta à sua tela inicial do jeito que a deixou.

[Widgets](../widgets/) · [Cenas](../scenes/) · [Mascotes](../mascots/)

## Experimente uma predefinição

Em um celular compatível com o NeronOS, abra **Home → Menu → Preset library**. As quatro predefinições incluídas funcionam sem internet.

| Predefinição | ID | O que fazer |
| --- | --- | --- |
| Basquete | `basketball` | Arremesse a bola na cesta ou passe para o mascote. |
| Caça às estrelas | `stargazer` | Toque em estrelas diferentes e acompanhe os contadores. |
| Tela noturna | `dashboard` | Confira a data, a hora e o nível da bateria de uma só vez. |
| Parceiro de treino | `training` | Toque no sinal de mais após cada repetição. |

Para manter sua configuração, abra a biblioteca novamente **com o cenário em andamento** e salve uma cópia. Ela inclui o estado atual dos widgets e fica no celular. Toque em **End scenario** para voltar à tela inicial. O Home lê o [índice e as páginas](../catalog/v2/) do mesmo commit em `main`. Sua cena não é enviada.

## Compartilhe uma predefinição

1. Copie um [exemplo](../presets/) para `presets/<id>.json`. Use dados fictícios e execute `node catalog-v2.mjs`.
2. Execute `node --test catalog.test.mjs` na raiz do repositório (Node.js 22 ou superior, sem dependências). Teste cada widget, encerre o cenário e verifique se a tela inicial original continua intacta.
3. Abra um pull request com as instruções de teste, os créditos e os termos de uso. A predefinição entra no catálogo após a revisão e a integração das alterações. Consulte o [guia de contribuição](../CONTRIBUTING.md) (em inglês).

Falta algum recurso? [Pesquise as solicitações existentes](https://github.com/mvsews/neron-workshop/issues) antes de [abrir uma nova](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). O formulário está em inglês. Descreva seu objetivo, o que falta e como verificar o resultado. **As solicitações são públicas.** Não inclua dados pessoais, segredos nem relatos de vulnerabilidades.

## Agentes e materiais

O formato 2 aceita widgets de texto, uma bola e uma cesta. As predefinições não executam código nem herdam permissões do agente. Consulte o [protocolo do neron-agent](../AGENT.md) (em inglês). O sistema envia automaticamente modelos anônimos compatíveis para análise.

Modelos de mascotes, widgets executáveis e materiais licenciados da MVSE não fazem parte do formato 2. O fato de o repositório ser público não dá permissão para reutilizar materiais de terceiros.
