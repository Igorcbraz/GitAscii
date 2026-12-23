# Busca orgânica e publicação de perfis

O destino de **GitHub README generator** é a [página inicial](https://gitascii.com/). A página deve deixar claro que o GitAscii gera READMEs de **perfil**. Quem procura documentação de instalação de um repositório tem outra necessidade.

## Referência antes da publicação

No [Search Console](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Agitascii.com), a consulta exata `github readme generator` não apareceu nas 173 consultas exibidas de 22/09 a 21/12/2026. Isso não permite atribuir posição ou volume zero. A consulta `readme generator` teve 16 impressões, zero cliques e posição média 76,7. Para `profile readme generator`, uma única impressão resultou em posição 8. A amostra é pequena demais para inferir uma tendência.

Comparação por URL de 27/10 a 23/11 e de 24/11 a 21/12/2026, na ordem anterior → atual. A posição média agrega várias consultas.

| Página            |  Cliques |    Impressões | Posição média |
| ----------------- | -------: | ------------: | ------------: |
| /                 | 170 → 95 | 1.036 → 1.615 |     3,8 → 6,9 |
| /vs/gprm          |    5 → 9 | 1.866 → 2.141 |     7,8 → 7,6 |
| /widgets          |    9 → 8 |     295 → 335 |        7 → 18 |
| /templates/python |    1 → 6 |        9 → 80 |    6,7 → 12,4 |

## Como avaliar a mudança

1. Anote a data do deploy. Inspecione a URL principal no Search Console e confira a canônica escolhida pelo Google e o HTML rastreado. Verifique título, H1, formulário, links de modelos e widgets. Confira se o sitemap público continua acessível.
2. Compare 28 dias completos após novo rastreamento com os 28 dias anteriores. Separe a consulta exata e as variantes com a expressão `^github (profile )?readme (generator|maker)$`. Confira país, dispositivo e página. Acompanhe separadamente termos com ASCII e buscas pela marca.
3. Em /widgets, compare consultas idênticas nas duas janelas. Diferencie perda de posição de novas consultas com classificação mais baixa. Em /vs/gprm, compare CTR dentro de faixas de posição semelhantes.
4. No GA4, compare sessões orgânicas de Google e Bing separadamente e acompanhe as etapas de [criação e publicação](site-analytics.md). Não atribua uma publicação individual a uma consulta anônima do Search Console.
5. Compare LCP, INP e CLS no percentil 75 por grupo de rota e tamanho de tela. Os parâmetros de evento são `route_group` e `viewport_group`. Para os cliques sem resposta no Clarity, separe sessões de /templates, /widgets e editor antes de investigar controles.

## Manutenção

Após alterar um modelo ou o renderizador, execute `npm run generate:thumbnails` no Node da versão indicada em .nvmrc. Revise os WebP de exemplo em public/template-previews. A geração usa dados simulados. Os previews pessoais são solicitados sob demanda.

Valide o HTML com o teste e2e/specs/landing-search.spec.ts e confira as páginas de templates e widgets. O teste da página inicial cobre inglês no HTML inicial e a escolha de português pelo navegador.
