---
name: gitascii-theme-packs
description: Criar, redesenhar e auditar categorias temáticas de widgets SVG e templates do GitAscii, incluindo lista do editor, cartões de seleção, prévias e exportação. Use para novos packs, fidelidade visual ao tema, ilustrações, problemas de leitura ou revisão de um tema existente.
---

# Packs temáticos do GitAscii

## Investigar antes de desenhar

1. Leia AGENTS.md, a documentação Next local relevante e .agents/docs/widget-creation-guide.md. Consulte .agents/docs/featured-widgets-design-standard.md para acabamento, materiais e detalhes vetoriais. As regras de altura e gatilho dos destaques pertencem àquela vitrine. Aqui, cada categoria tem direção própria.
2. Pesquise na internet cada tema, mesmo quando já existe no catálogo. Priorize fotos, manuais, peças editoriais, interfaces e transmissões originais. Abra as imagens ou páginas de referência. Registre links, época ou modelo e três decisões observáveis de forma, hierarquia e comportamento. Evite misturar gerações do produto por acidente.
3. Descreva a composição sem usar o nome da marca. Se a identificação depender só de um logotipo, uma cor ou texto promocional, volte às referências. Escolha qual objeto o usuário vai operar e como os dados reais do GitHub se encaixam nele.

## Criar três superfícies coerentes

- Projete título, ícones, tipografia, ordem dos dados, ritmo, expansão, busca filtrada, seleção, foco e hover da lista como partes do objeto. Compartilhe comportamento técnico. Permita estruturas diferentes entre categorias. Recuse séries de cartões com o mesmo ícone à esquerda, subtítulo minúsculo e gradiente trocado.
- Exemplo de hardware: use a [Click Wheel da Apple](https://cdsassets.apple.com/live/6GJYWVAV/user/ma630_ipod_classic_120gb_en.pdf) para navegar na lista LCD e confirmar o item selecionado. Exemplo de esporte: extraia do [NBA Stats](https://www.nba.com/stats/overview) a lógica de escalação, placar, camisa e mapa de arremessos. Para [Wrapped](https://newsroom.spotify.com/2024-12-04/10-years-spotify-wrapped/), faça do ranking e dos números a ilustração. Pesquise de novo ao mudar o tema.
- Construa arte vetorial específica com silhueta legível, proporção, perspectiva e direção de luz consistentes. Desenhe junções, recortes, relevos e reflexos onde o material os pede. Remova enfeites aleatórios, emoji como ilustração, brilho sobre texto e controles sem função. Use apenas ativos autorizados.
- Organize o template como composição editorial de 800 px. Confira margens, alinhamento, ordem de leitura, fundo, recortes e espaços negativos. O seletor de template deve antecipar a composição e indicar o estado ativo. Preserve interações de clique, arraste, teclado e prévia.

## Decidir a forma do catálogo

- Quando restar um widget, retire o filtro, a categoria e o template unitário. Mantenha seu ID e registre-o em FEATURED_WIDGET_IDS e WIDGET_CATALOG. Implemente o seletor em WidgetCardItem conforme .agents/docs/featured-widgets-design-standard.md, com material, desenho vetorial específico, movimento próprio do objeto e Plus de 15 px. Confira os botões de busca e arraste.
- Preserve a operação do objeto. O iPod é a referência de interação, densidade e acabamento. Mostre os quatro itens diretamente no LCD e mantenha a roda funcional. Para os demais packs, reutilize o botão nativo de expansão da WidgetLibrary, separado das linhas, inclusive tipografia e estados.
- Para jornal, estude a hierarquia da primeira página. Componha cabeçalho gótico vetorial, manchete serifada, fios finos e colunas com dados reais. Evite inventar texto jornalístico, imagens genéricas ou seções vazias. No bilhete, organize rota, passageiro e canhoto. Na camisa, modele costura, trama e dobras. O tecido precisa funcionar com e sem animação.
- Quando o usuário reprovar um conceito, redesenhe a hierarquia, as ações e a leitura dos dados antes de ajustar cores ou medidas. Compare cada captura com a referência sem depender do nome da categoria.
- Não reintroduza categorias descartadas ao regenerar o registro. Inspecione o catálogo, busca, traduções, templates, renderizadores, painel de propriedades e arquivos de arte. Reordene os widgets restantes para não deixar buracos.

## Integrar

- Confira src/constants/widgetIds.ts, src/features/widgets/themes/{packs,shared,index.ts}, WidgetRegistry, catálogo do editor e as traduções em src/i18n/locales. Reuse themeMetrics, IDs por instância, escape XML depois de transformar strings e tamanhos mínimos. Verifique dados vazios, avatar indisponível e mais de uma instância. Respeite forceStatic e redução de movimento.
- Edite WidgetLibrary.tsx e WidgetLibrary/{ThemePackCardItem.tsx,ThemePack.module.css,TemplateLibrarySection.tsx} em src/features/editor/components/Sidebar conforme necessário. Preserve a identidade ao filtrar e recolher.
- Atualize src/data/templates/<id>.json e templatesData.ts. Rode npm run generate:templates quando alterar o registro. Evite edição manual de generated.ts.

## Auditar antes de entregar

1. Da raiz, rode npx tsx .agents/skills/gitascii-theme-packs/scripts/audit.ts. A saída padrão em scratch/theme-audit contém dois PNGs estáticos e dois SVGs exportados pelo motor por pack. Passe outro diretório como argumento para preservar comparações. Use THEME_BROWSER para escolher um canal Playwright instalado. O script testa XML estático e exportado e sinaliza texto fora dos limites. Ele usa dados simulados sem recursos externos e cobre os widgets presentes nos templates JSON.
2. Abra as capturas em escala real e reduzida. Compare com as referências e examine todos os widgets avulsos ausentes do template. Procure texto cortado, números sobrepostos, contorno sem preenchimento, filtros com IDs duplicados e letras perdidas nos extremos de arcos. Use preenchimento sólido e paint-order="stroke" para contornos. Verifique contraste sobre o pior trecho do fundo, mirando 4,5:1 em texto comum e 3:1 em títulos grandes. Reduza a informação antes de encolher a fonte.
3. Teste o editor em largura estreita e normal, idioma longo, categorias fechadas e expandidas, busca, teclado, arraste, inserção, prévia, troca de template e SVG exportado no navegador. Compare versão animada, estática e sem avatar. O script isolado não cobre esses fluxos.
4. Corrija e renderize novamente até resolver os defeitos observados. Rode TypeScript e ESLint nos arquivos relevantes. Guarde as capturas para a revisão interna. Na entrega, indique onde experimentar no editor, o que foi testado e eventuais limites. Envie imagens quando solicitado. Nunca declare aprovação visual com base apenas em compilação.

## Critérios de revisão do catálogo

- Compare a altura com as categorias antigas. Mire linhas de 28–34 px em uma linha, tipografia de 12–13 px, títulos curtos, ícones discretos. Separe visualmente título, itens e expansão. Integre os três apenas quando o objeto físico justificar, como no iPod. Confira o contraste do rodapé sobre o fundo real da barra.
- Confirme o significado de memes no relato original. Sherex é ShareX, programa de capturas de tela. Preserve IDs históricos mesmo quando o nome público mudar.
- Em esporte, ofereça escolhas reais e explique a relação com métricas do perfil. Em retrospectivas, privilegie comparações, distribuição temporal e colaboração. Nunca apresente desempenho inventado como dado do GitHub.

## Revisão de templates e movimento

- Use a geometria real de template.layout na miniatura. Mire 36–40 px por linha. Mantenha o nome legível, a autoria, o estado ativo e a prévia por foco ou hover. Preserve o acesso a importar e exportar JSON.
- Aplique a linguagem do objeto também à interação. No iPod preserve o repouso, anime os controles ao passar o mouse e respeite prefers-reduced-motion. Verifique o SVG estático separadamente.
- Use design-taste-frontend para revisão de hierarquia e ian-xiaohei-illustrations para humor editorial quando a cena justificar. A ilustração deve realizar a ação central da história.

## Botões em destaque

- Compare lado a lado com GitFest, Pokémon Card e GitFut. Desenhe uma composição independente por objeto, com apenas o nome visível. Compartilhe os eventos de inserção e arraste. Recuse um molde de ícone, tarja e subtítulo.
- Dê a cada objeto uma ação própria no hover e no foco, como virar a página, decolar ou balançar no cabide. Confira o gesto no navegador e preserve a leitura em repouso e com movimento reduzido.

- A silhueta deve identificar o objeto antes da leitura. Deixe o gatilho de adição livre de códigos, imagens e texto. Teste entrada, acompanhamento do ponteiro, saída, teclado e movimento reduzido.
- Reutilize Switch, grades pesquisáveis com prévias e botões compactos do editor. Confira nomes curtos, extensos, caracteres largos, zero e números de oito dígitos no tamanho real. Preserve a fonte do editor durante as prévias, isolando as regras do SVG.
- Para os destaques atuais, rode `npx tsx .agents/skills/gitascii-theme-packs/scripts/check-hover.ts` com o editor local aberto. Verifique o movimento depois da entrada, a resposta ao cursor, a saída e a preferência de movimento reduzido.

## Aplicar o aprendizado a uma categoria nova

Antes de implementar a coleção inteira, escolha um widget representativo e percorra o caminho completo com um perfil real: linha da biblioteca, inserção, personalização, canvas e exportação. Use o mesmo dado nas comparações. Uma listagem convincente pode esconder um SVG que ainda parece um painel genérico.

Para cada widget, complete esta frase de trabalho: **“O usuário vê \_**, reconhece o objeto por \_**, lê ___ do GitHub e pode escolher \___.”** Especifique a parte do objeto que comunica o dado. Na torre de tempos, a distância até o líder é a diferença de estrelas ou forks. No inventário, a linguagem determina o minério e a porcentagem informa sua participação. Na retrospectiva, uma frase explica o que mudou entre períodos. Se as respostas de dois widgets forem iguais, reveja a função e a composição de cada um.

### Materiais, fonte e legibilidade

- Reproduza a construção do objeto na escala em que será exibido. Num jornal, combine masthead, manchete serifada, colunas justificadas, fios e símbolos monocromáticos. Distribua cor, dobras suaves e desgaste entre miolo e extremidades. Uma sombra atravessando a manchete prejudica a leitura. Num recibo térmico, use corte serrilhado, leve curvatura, textura discreta e tipografia de impressão. Mantenha o crédito e o link ao Receiptify mesmo quando o usuário editar a mensagem final.
- Na camisa, componha gola, cavas, tecido, nome e número como uma peça. A inscrição deve acompanhar o mesmo relevo que o número. Confira a palavra mais longa e a menor camisa. No semáforo da F1, dê espessura aos suportes, projete as viseiras sobre as lentes e faça a luz nascer na matriz de LEDs. Cada detalhe deve explicar material, encaixe ou função.
- Escolha fonte pela voz do objeto. O Wrapped usa Bricolage Grotesque para títulos e Space Mono para recibo e índices. São referências específicas daquela categoria. Mantenha escolhas de identidade, como a manchete do jornal, sob direção do tema. Verifique a fonte efetivamente carregada no navegador e no SVG exportado, inclusive acentos, números e símbolos. Use fontes licenciadas e escopo por widget. Passar o mouse sobre uma prévia jamais deve mudar a fonte do editor.
- Em coleções de jogo, varie a cena e o ponto de vista. Inventário, livro, terreno e vagonete têm construções distintas. Para o livro, confira lombada, camadas de folhas, volume das páginas e posição do texto em cada folha. Para o minério, diferencie silhueta, faces e veios. A associação linguagem–minério precisa sobreviver à troca de perfil e à mudança de posição no ranking. Use arte original. Pixelização e paleta, por si sós, são indícios insuficientes de identidade.

### Movimento e organização da biblioteca

- Especifique repouso, entrada, ação e retorno. No Boarding Pass, o avião começa centralizado e percorre o bilhete; o código de barras deixa espaço para o nome e o botão de adicionar. No Locker Room, a bola tem trajetória própria, a camisa tem outro ritmo e a faixa amarela entra da esquerda para a direita atrás do texto. No jornal, a folha vira com transição. Reserve o feixe de luz a superfícies que realmente refletem, como o GitFut.
- Acione a cena em toda a área útil e também ao focar pelo teclado. Teste entradas e saídas rápidas e a repetição do gesto. Deixe o título legível durante o movimento. O estado de movimento reduzido deve mostrar o objeto completo.
- Anime também o fechamento da categoria. Mantenha o conteúdo montado durante a saída e use o comportamento compartilhado de `CategoryFold`. Confira redução de movimento, cliques repetidos e a posição da roda no iPod. Use o controle de carregar mais do site para listas extensas.
- Ordene os destaques pensando no conjunto. A sequência de referência é jornal, GitFest, Boarding Pass, Pokémon Card, GitFut e Locker Room. Observe a passagem entre papel, bilhete, card e tecido. Ao inserir um destaque, avalie seus dois vizinhos em largura real.

### Dados e personalização

- Vincule cada número a uma origem, unidade e período. Diferencie commits de contribuições, calendário de 365 dias de ano civil e ranking atual de histórico anual. No Wrapped, compare meses completos para escolher o mês de pico. Explique o denominador de cada porcentagem e o critério do ranking de linguagens. Trate zero, calendário indisponível e lista vazia como estados distintos.
- Ofereça escolhas que mudem a leitura. Na F1, equipe define a pintura, piloto define identidade e número, e o período define os três setores de contribuição. No Locker Room, permita equipe com prévia, nome próprio ou de repositório, número manual ou métrica, fundo opcional e identificação do perfil desligada por padrão. Teste a troca de equipe para evitar um piloto incompatível.
- Reutilize os componentes e tamanhos de [personalização do editor](../../docs/widget-controls-design-principles.md) e siga o **Padrão Canva (Seção 5.14)** de [widget-creation-guide.md](../../docs/widget-creation-guide.md). Use grade pesquisável com prévias para coleções visuais, swatches para cores/biomas/paletas, sliders para quantidades, botões com ícones Lucide para poucas alternativas (nunca `<select>`), `Switch` para opções binárias e `ArrowUp`/`ArrowDown` para reordenar métricas/linhas. Conecte `backgroundColor` e `accentColor` (e `secondaryColor` quando aplicável) como overrides livres com botão de restaurar cores do tema, sem deixar controles mortos no `PropertiesPanel`. Mantenha rótulos localizados e padrões úteis para quem só adiciona o widget.
- No Y2K, transparência remove o fundo externo e preserva a carcaça, o LCD, as janelas e a leitura. Confira em fundos claro e escuro. Para linguagens, ofereça texto, ícone ou ambos, com alternativa legível quando faltar símbolo. Preserve dados e configurações de instâncias antigas ao evoluir um widget.

### Templates e retrospectivas

- Dê a cada template um uso concreto. Mineral Survey combina minério, transporte e diário. Mixtape 2004 combina player, conversa e discos. Qualifying Session combina largada, classificação, piloto e telemetria da mesma equipe. Escolha configurações complementares, desenhe o layout e aplique o template no editor para conferir o conjunto.
- Para uma retrospectiva, escolha uma descoberta por etapa. Preserve a altura do player entre cenas, anime avanço e retorno e confira pausa, teclado e movimento reduzido. Ofereça tanto adicionar a história atual quanto usar o template completo pelo fluxo normal do editor. Confirme a quantidade de instâncias inseridas e a disponibilidade de desfazer.
- Ao melhorar um conjunto existente, mantenha IDs e layouts salvos. Quando houver pedido de preservar a arte anterior, ofereça uma edição selecionável, como no inventário e no diário. Registre novos widgets com IDs próprios. Verifique as entradas individuais mesmo quando elas ficam atrás de “Carregar mais”.

### Critério de entrega

No editor local, passe pela lista recolhida e expandida, busque o item, use foco e hover, adicione-o e altere uma propriedade que mude a arte e outra que mude o dado. Compare o canvas com o SVG exportado e aplique pelo menos um template que use o widget. Examine o tamanho de leitura real com perfil esparso, nome longo e números grandes. Antes de concluir, identifique **qual defeito visual a revisão detectou, se houve algum, e quais fluxos foram realmente verificados**. Diferencie a verificação técnica da aprovação estética pelo usuário.
