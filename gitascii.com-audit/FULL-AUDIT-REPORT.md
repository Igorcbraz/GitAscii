# Descoberta do GitAscii em buscas sem marca

Auditoria de 23/12/2026. A coleta HTTP cobriu as 25 páginas do [sitemap público](https://gitascii.com/sitemap.xml). A coluna de evidências descreve a versão publicada. As mudanças no repositório ainda precisam de implantação. O [arquivo de dados](audit-data.json) traz os resultados por URL e limita os links internos aos destinos do sitemap.

## O que vale priorizar

### Aquisição

O título da home começa pela marca e destaca ASCII. O H1 recebido estava em português, enquanto o título e a descrição estavam em inglês. Priorizar a intenção de gerar um README de perfil. Manter uma única URL principal e validar o idioma do HTML sem JavaScript.

### Experiência

Seis páginas de tecnologias indicavam temas incompatíveis com os valores light e dark. Cinco páginas de widgets encaminhavam à home sem aplicar a escolha. Associar exemplos a layouts disponíveis e testar a abertura do editor a partir do resultado de busca.

### Dados estruturados

O aplicativo era descrito nas 25 páginas, inclusive em termos e privacidade. Concentrar as entidades gerais na home. Identificar a documentação de widgets como TechArticle.

### Desempenho

A primeira leitura da home e de /explore excedeu 22 segundos. As duas responderam no segundo teste. Verificar a resposta em cache frio depois da publicação e monitorar a conclusão do diretório.

## Cobertura

Todas as 25 URLs retornaram HTTP 200 ao fim das tentativas. Cada página tinha um H1, diretiva index, follow, título e descrição distintos e canônica correspondente. Não faltava atributo alt nas imagens observadas. Isso não confirma indexação, qualidade das descrições ou posição no Google. O robots.txt permitia o acesso às páginas do sitemap.

O primeiro teste usou limite de leitura de 22 segundos, com três requisições simultâneas no máximo. Repeti apenas as duas falhas com limite de 85 segundos. Essa amostra não mede Core Web Vitals. A versão local já limitava consultas à comunidade na home. A nova mudança em /explore permite enviar o cabeçalho enquanto o diretório carrega, mas o custo da consulta completa permanece.

## Intenção de busca

O [gerador de Linder Hassinger](https://readme.linderhassinger.dev/) começa pelo usuário e oferece prévia de Markdown. O [projeto de Mauro de Souza](https://github.com/maurodesouza/profile-readme-generator) destaca a montagem visual. Os resultados consultados sugerem que a pessoa quer experimentar o gerador. A home deve oferecer essa ação imediatamente. A comparação é qualitativa e não representa a ordem do Google em um país específico.

| Busca                                 | Destino existente                            |
| ------------------------------------- | -------------------------------------------- |
| github readme generator               | [/](https://gitascii.com/)                   |
| github profile readme generator       | [/](https://gitascii.com/)                   |
| readme generator                      | [/](https://gitascii.com/)                   |
| github profile readme templates       | [/templates](https://gitascii.com/templates) |
| github readme widgets                 | [/widgets](https://gitascii.com/widgets)     |
| how to create a github profile readme | [/guides](https://gitascii.com/guides)       |
| github profile readme examples        | [/explore](https://gitascii.com/explore)     |
| gprm alternative                      | [/vs/gprm](https://gitascii.com/vs/gprm)     |

O [guia oficial do GitHub](https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme) sustenta as instruções sobre repositório público, nome de usuário e README.md na raiz. A [orientação do Google sobre títulos](https://developers.google.com/search/docs/appearance/title-link) fundamenta a revisão de títulos e idioma.

## Limites

Usei o roteiro de auditoria do Claude SEO 3.0.0, coleta própria por URL, inspeção do código e testes locais. Sem medições de campo, inventário de links externos ou volume de buscas, deixei a nota global sem valor. Veja a [referência histórica do Search Console](../docs/search-performance.md) e o [plano de validação](ACTION-PLAN.md).
