# Guia de Criação de Novos Widgets e Categorias no GitAscii

> **Documentação de Referência para Agentes e Desenvolvedores**  
> Este documento define os padrões obrigatórios e o fluxo de trabalho completo para implementar novos widgets (internos ou externos), criar categorias temáticas com estilos únicos, e projetar controles e redimensionamentos no padrão profissional do GitAscii.

---

## Sumário

1. [Visão Geral da Arquitetura](#1-visão-geral-da-arquitetura)
2. [Criando uma Nova Categoria Temática](#2-criando-uma-nova-categoria-temática)
3. [Implementando um Novo Widget (Passo a Passo End-to-End)](#3-implementando-um-novo-widget-passo-a-passo-end-to-end)
4. [Redimensionamento Automático e Responsividade SVG](#4-redimensionamento-automático-e-responsividade-svg)
5. [Padrão da Plataforma para Filtros e Painel de Propriedades](#5-padrão-da-plataforma-para-filtros-e-painel-de-propriedades)
6. [Estilização Única por Categoria na Library](#6-estilização-única-por-categoria-na-library)
7. [Checklist Obrigatório de Entrega](#7-checklist-obrigatório-de-entrega)

---

## 1. Visão Geral da Arquitetura

O GitAscii é um gerador de perfis GitHub baseado em composição visual de widgets e renderização vetorial SVG pura.

```
┌────────────────────────────────────────────────────────┐
│               1. Catálogo & Sidebar                    │
│    WIDGET_CATALOG + WIDGET_CATEGORIES + WidgetLibrary  │
└──────────────────────────┬─────────────────────────────┘
                           │ (Adicionar ao Canvas)
┌──────────────────────────▼─────────────────────────────┐
│                 2. Editor Store & State                 │
│      useEditorStore (dimensions, position, config)     │
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
┌──────────────▼─────────────┐ ┌──────────▼──────────────┐
│  3. Painel de Propriedades │ │   4. Engine de SVG      │
│     (Controls & Filters)   │ │  (WidgetRenderer + R.)  │
│  - Presets & Layout modes  │ │  - Renderiza SVG puro   │
│  - Filtros & Seleção       │ │  - Adapta ao viewBox    │
│  - Auto-Resize dinâmico    │ │  - Keyframes & Animações│
└────────────────────────────┘ └─────────────────────────┘
```

---

## 2. Criando uma Nova Categoria Temática

Cada categoria temática no GitAscii possui **identidade visual própria**, refletindo a proposta visual dos widgets que ela agrupa (ex: _Codeweb Aura_ tem gradientes cósmicos e glassmorphism; _Control Plane_ tem estética blueprint/cyber monocromática; _ASCII Profile_ tem estética terminal âmbar).

### 2.1. Passo 1: Registrar o ID da Categoria

No arquivo [src/constants/index.ts](file:///C:/Repos/GitAscii/src/constants/index.ts):

```ts
export const WIDGET_CATEGORIES = {
  ESSENTIAL: 'essential',
  INTERACTIVE: 'interactive',
  STATS: 'stats',
  EXTERNAL: 'external',
  MISC: 'misc',
  GODPROFILE: 'godprofile',
  ASCIIPROFILE: 'asciiprofile',
  CONTROLPLANE: 'controlplane',
  CODEWEB_DEV: 'codeweb-dev',
  MINHA_NOVA_CATEGORIA: 'minha-nova-categoria', // <-- Adicionar aqui
} as const
```

### 2.2. Passo 2: Registrar o Filtro na Sidebar

No arquivo [src/features/editor/config/widgets.ts](file:///C:/Repos/GitAscii/src/features/editor/config/widgets.ts):

```ts
export const WIDGET_FILTERS: WidgetFilterItem[] = [
  // ... filtros existentes
  {
    id: 'minha-nova-categoria',
    labelKey: 'editor.sidebar.filter.minha_nova_categoria',
    defaultLabel: 'Minha Categoria',
    icon: Sparkles, // Ícone Lucide representativo
    match: (item) => item.category === WIDGET_CATEGORIES.MINHA_NOVA_CATEGORIA,
  },
]
```

### 2.3. Passo 3: Adicionar Traduções

No arquivo [src/i18n/index.tsx](file:///C:/Repos/GitAscii/src/i18n/index.tsx), adicione as chaves em português e inglês para o filtro e cabeçalho da categoria.

### 2.4. Passo 4: Criar a Seção Visual Customizada na Library

No arquivo [src/features/editor/components/Sidebar/WidgetLibrary.tsx](file:///C:/Repos/GitAscii/src/features/editor/components/Sidebar/WidgetLibrary.tsx):

- Crie um bloco colapsável dedicado para a categoria.
- Aplique uma paleta de cores temática (bordas, texto, badges, hover shadows).
- Veja exemplos na [Seção 6](#6-estilização-única-por-categoria-na-library).

---

## 3. Implementando um Novo Widget (Passo a Passo End-to-End)

Toda implementação de widget requer modificações em pontos específicos da codebase:

### Checklist de Arquivos a Tocar:

1. `src/constants/index.ts`: Adicionar constante em `WIDGET_IDS`.
2. `src/features/editor/config/widgets.ts`: Registrar no `WIDGET_CATALOG` com dimensões padrão (`defaultSize`), categoria, ícone e badge.
3. `src/features/widgets/renderers/MeuWidgetRenderer.ts`: Criar o motor que gera a string SVG limpa.
4. `src/engine/core/WidgetRenderer.ts`: Importar e adicionar o `case WIDGET_IDS.MEU_WIDGET` no switch.
5. `src/features/editor/components/Properties/MeuWidgetControls.tsx`: Criar o painel de filtros e propriedades.
6. `src/features/editor/components/Properties/PropertiesPanel.tsx`: Conectar o componente de controles ao widget selecionado.
7. `src/features/editor/components/Sidebar/WidgetPreviewTooltip.tsx`: Definir o tamanho de preview no tooltip.
8. `src/app/api/[username]/[profileSlug]/route.ts`: Adicionar dimensões padrão no fallback de renderização da API.

---

## 4. Redimensionamento Automático e Responsividade SVG

> [!IMPORTANT]
> **Regra de Ouro do GitAscii:** O usuário **nunca** deve ver conteúdo cortado ou espaços em branco gigantes após mudar uma configuração (ex: alternar layout de 1 coluna para grid de 2 colunas, adicionar/remover tags, mostrar/esconder descrição).

### 4.1. Fórmulas Determinísticas de Dimensão

No painel de controles do widget, calcule a nova altura/largura e atualize o store imediatamente:

```tsx
// Exemplo em MeuWidgetControls.tsx
const handleLayoutChange = (newLayout: 'single' | 'grid' | 'cards') => {
  let targetHeight = 220

  if (newLayout === 'single') {
    targetHeight = 160
  } else if (newLayout === 'grid') {
    const rows = Math.ceil(activeItems.length / columns)
    targetHeight = 80 + rows * 64
  } else if (newLayout === 'cards') {
    targetHeight = 260
  }

  // 1. Atualiza a configuração do widget
  updateWidgetConfig(instanceId, { layout: newLayout })

  // 2. Redimensiona o container sem poluir o histórico de undo
  useEditorStore.getState().updateWidget(instanceId, {
    dimensions: {
      width: currentDimensions.width || 800,
      height: targetHeight,
    },
  })
}
```

### 4.2. Padrões de SVG para Responsividade e Redimensionamento Proporcional

- **Widgets de Layout Base / ASCII Cards (Escala Proporcional)**:
  - Para widgets com layout fixo de caracteres, fontes monospace ou cards (ex: ASCII Premium Kit, Bento Grids, Radar Cards), utilize dimensões base de design no `viewBox` combinadas com `preserveAspectRatio="xMidYMid meet"`:
    ```xml
    <svg
      xmlns="http://www.w3.org/2000/svg"
      id="${id}"
      width="${width}"
      height="${height}"
      viewBox="0 0 ${BASE_WIDTH} ${BASE_HEIGHT}"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
    >
    ```
  - Isso garante que, ao redimensionar o widget na tela (mesmo para tamanhos menores), todo o conteúdo (textos, barras, bordas e ícones) **escale suavemente de forma proporcional** sem truncar nem cortar o conteúdo.
  - Ative `lockAspectRatio: true` na inicialização do widget no `editorStore.ts`.

- **Background Transparente por Padrão**:
  - Respeite `transparentBackground: true` e `bg === 'transparent'`:
    ```ts
    const isTransparent =
      !cfg.backgroundColor ||
      cfg.backgroundColor === 'transparent' ||
      Boolean(cfg.transparentBackground)
    const bgRect = isTransparent ? '' : `<rect width="100%" height="100%" fill="${bg}" rx="6"/>`
    ```

### 4.3. Isolamento Estrito de CSS & Prevenção de Vazamento de Fontes e Estilos Globais

> [!CAUTION]
> **PERIGO CRÍTICO DE VAZAMENTO DE ESTILOS NO EDITOR (CASO ASCII PREMIUM KIT):**  
> Quando os SVGs são renderizados inline no DOM pelo React (como no hover de preview `WidgetPreviewTooltip` na biblioteca de widgets ou dentro do Canvas do editor via `dangerouslySetInnerHTML`), qualquer tag `<style>` contida no SVG é parseada pelo navegador como uma **folha de estilos global para toda a página**!
>
> **O que causou o bug:**  
> Se o renderer do widget declarar seletores nus como:
>
> ```css
> text {
>   font-family: 'JetBrains Mono', monospace;
>   font-size: 12px;
>   white-space: pre;
> }
> ```
>
> No exato momento em que o usuário passa o mouse sobre o card na barra lateral e o tooltip de preview é montado, o navegador aplica essa regra a **todos os elementos `<text>` de toda a aplicação** (incluindo o canvas, widgets existentes, réguas, botões e labels SVG). Ao retirar o mouse, o tooltip desmonta e a fonte volta ao normal, causando um efeito visual desconcertante de layout quebrando e fontes piscando.

#### Regras Obrigatórias para `<style>` em SVGs:

1. **Sempre gerar um ID de escopo seguro e sanitizado**:

   ```ts
   const rawId = widget?.instanceId || 'meu-widget-prefix'
   const id = rawId.replace(/[^a-zA-Z0-9_-]/g, '_')
   ```

2. **Sempre definir `id="${id}"` na tag raiz `<svg>`**:

   ```svg
   <svg xmlns="http://www.w3.org/2000/svg" id="${id}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">
   ```

3. **Escopar todo seletor de tag ou classe com `#${id}` (SEM incluir `tspan` na regra de fill)**:

   ```css
   /* ✅ CORRETO (100% isolado, cores dos tspans preservadas): */
   #${id} text {
     font-family: 'JetBrains Mono', 'Courier New', Consolas, monospace;
     font-size: ${FONT_SIZE}px;
     fill: ${textChalk};
     white-space: pre;
   }
   #${id} .cursor { animation: blink-${id} 0.8s infinite; }
   #${id} .frame-${f} { opacity: 0; animation: show-${id}-${f} ${DUR}s forwards; }

   /* ❌ PROIBIDO: NUNCA inclua #${id} tspan na regra de CSS fill! */
   /* Em SVG, regras CSS no seletor tspan têm prioridade sobre o atributo presentation inline `<tspan fill="...">`, */
   /* o que apaga todas as cores de destaque e deixa todo o texto branco/monocromático. */
   #${id} text, #${id} tspan { fill: ${textChalk}; }

   /* ❌ TOTALMENTE PROIBIDO (vaza para toda a aplicação e quebra o editor): */
   text { font-family: 'JetBrains Mono'; }
   text, tspan { font-size: 12px; }
   .cursor { animation: blink 0.8s infinite; }
   .frame-0 { opacity: 1; }
   ```

4. **Sempre sufixar nomes de `@keyframes` com o ID da instância (`${id}`)**:

   ```css
   /* ✅ CORRETO: */
   @keyframes blink-${id} {
     0%, 49% { opacity: 1; }
     50%, 100% { opacity: 0; }
   }
   @keyframes show-${id}-${f} {
     0%, ${startPct}% { opacity: 0; }
     ${startPct}%, 100% { opacity: 1; }
   }

   /* ❌ PROIBIDO (colide entre múltiplos widgets e previews): */
   @keyframes blink { ... }
   @keyframes show-0 { ... }
   ```

5. **Sempre sufixar IDs de `<defs>`, `<pattern>`, `<filter>`, `<clipPath>`, `<linearGradient>` com `${id}`**:
   ```svg
   <pattern id="scan-${id}" ...>
   <filter id="glow-${id}" ...>
   <clipPath id="clip-${id}" ...>
   <linearGradient id="grad-${id}" ...>
   ```

---

## 5. Padrão da Plataforma para Filtros e Painel de Propriedades

O painel de propriedades deve seguir o padrão visual e de interação do GitAscii:

### 5.1. Camada 1 — Presets Visuais Rápidos (Quick Themes)

Ofereça botões de 1 clique para temas pré-configurados:

- Cores de destaque (Ex: _Cosmic Cyan_, _Sunset Amber_, _Cyber Lime_, _Minimal Noir_).
- Gradientes e efeitos visuais combinados.

### 5.2. Camada 2 — Seleção de Layout Visual (Pickers com Ícones)

- **Nunca use `<select>` HTML puro para layout**: Use grupos de botões com ícones Lucide (`LayoutGrid`, `LayoutTemplate`, `Rows`, `Columns`).
- O estado ativo deve ter destaque evidente com `bg-signal-lime/20 text-signal-lime border-signal-lime/40` ou a cor de destaque do tema.

### 5.3. Camada 3 — Filtros de Conteúdo e Seleção Granular

- **Seleção Positiva vs Negativa**:
  - Se a lista for finita (ex: redes sociais, métricas), permita ligar/desligar cada item com chips/pills interativos.
  - Se for longa (ex: tecnologias, repositórios), forneça **campo de busca**, lista com scroll (`max-h-48 overflow-y-auto`) e atalhos de seleção rápida.
- **Preservação de Ordem**: Ao adicionar tags ou repositórios, mantenha a ordem selecionada pelo usuário.

### 5.4. Camada 4 — Controles de Estilo e Personalização Fina

- **Switches/Toggles claros**: Para ligar/desligar animação, ícones, badges, glow e prompts.
- **Sliders numéricos com feedback visual**: Para opacidade, blur, velocidade de animação e raio de borda.
- **Custom Assets (Imagens / GIFs / Ícones)**: Suporte para URL direta, preview em miniatura e remoção fácil.

### 5.5. Arquitetura de Cores, Temas Globais e Regras de Posicionamento

> [!IMPORTANT]
> **Regra Obrigatória de Centralização:**  
> **NUNCA** crie inputs de cor de destaque, cor secundária, fundo ou texto dentro do arquivo específico `MeuWidgetControls.tsx`.  
> Toda a personalização de cores do widget **deve residir exclusivamente no topo do painel de propriedades (`PropertiesPanel.tsx`) na seção `Cores & Tema`**.

#### Padrões de Implementação de Cor:

1. **Suporte a Cor Secundária (`supportsSecondaryColor`)**:
   - Se o seu widget utiliza uma paleta de duas cores de destaque (ex: cor primária para bordas/título e cor secundária para tags/subtítulos como em _Surveillance_, _Control Plane_, _ASCII Premium Kit_ ou _Codeweb_), registre a verificação em `PropertiesPanel.tsx`:
     ```tsx
     const isSurveillance = selectedWidget.widgetId.startsWith('surveillance-')
     const isAsciiPremium = selectedWidget.widgetId.startsWith('premium-ascii-')
     const supportsSecondaryColor =
       isSurveillance ||
       isAsciiPremium ||
       selectedWidget.widgetId.startsWith('controlplane-') ||
       selectedWidget.widgetId === 'codeweb-retro-grid' ||
       'secondaryColor' in cfg
     ```
2. **Presets de Temas de 1 Clique (Theme Presets)**:
   - Se a categoria tiver combinações pré-definidas de cores (como _Matrix Green_, _Cyber Amber_, _Electric Cyan_, _Dracula Neon_, _Solarized Teal_, _Monochrome Silver_, _Crimson Alert_, _Synthwave Sunset_, _Golden Horizon_), posicione a grade de botões de presets **diretamente dentro da seção `Cores & Tema` no `PropertiesPanel.tsx`**, logo abaixo dos `ColorPicker`s.
   - Ao clicar no preset, atualize `accentColor`, `secondaryColor`, `borderColor` e `backgroundColor` em conjunto:
     ```tsx
     updateWidgetConfig(selectedWidget.instanceId, {
       accentColor: th.primary,
       secondaryColor: th.secondary,
       borderColor: th.border,
       backgroundColor: th.background,
     })
     ```
3. **Resolução de Cores no Renderer (`SurveillanceRenderers.ts` ou `MeuRenderer.ts`)**:
   - O renderer deve sempre priorizar a sobrescrita do widget e fazer fallback automático para o estilo global:
     ```ts
     const primary = (cfg.accentColor as string) || globalStyles.accentColor || '#55ffff'
     const secondary = (cfg.secondaryColor as string) || '#c084fc'
     ```
4. **Glows e Bordas Translúcidas Dinâmicas com `hexToRgba`**:
   - Nunca fixe valores de cores em `rgba(...)` estáticos no SVG. Use uma função utilitária `hexToRgba(hex, alpha)` para que gradientes radiais de fundo, bordas translúcidas (ex: 30%, 18%, 60%) e sombras glow acompanhem 100% a cor escolhida pelo usuário.

### 5.6. Tinting Dinâmico de Fotos e Câmeras em SVG (Efeito CRT / Night-Vision)

Ao renderizar fotos de perfil, avatares ou feeds de câmeras em widgets de estilo tecnológico ou retrô, **nunca use filtros CSS com rotação fixa de matiz** como `hue-rotate(150deg)`. Em vez disso, use um filtro vetorial SVG `<filter id="avtint-${id}">` em `<defs>` que calcula os valores normalizados dos canais RGB da cor primária:

```ts
const hex = (pal.primary || '#55ffff').replace('#', '')
const rNorm = (parseInt(hex.slice(0, 2) || '55', 16) / 255).toFixed(3)
const gNorm = (parseInt(hex.slice(2, 4) || 'ff', 16) / 255).toFixed(3)
const bNorm = (parseInt(hex.slice(4, 6) || 'ff', 16) / 255).toFixed(3)
```

No SVG:

```xml
<filter id="avtint-${id}">
  <feColorMatrix type="matrix" values="
    0.33 0.33 0.33 0 0
    0.33 0.33 0.33 0 0
    0.33 0.33 0.33 0 0
    0    0    0    1 0
  " result="gray"/>
  <feComponentTransfer in="gray" result="contrast">
    <feFuncR type="linear" slope="1.2" intercept="-0.08"/>
    <feFuncG type="linear" slope="1.2" intercept="-0.08"/>
    <feFuncB type="linear" slope="1.2" intercept="-0.08"/>
  </feComponentTransfer>
  <feColorMatrix in="contrast" type="matrix" values="
    ${rNorm} 0 0 0 0
    0 ${gNorm} 0 0 0
    0 0 ${bNorm} 0 0
    0 0 0 1 0
  "/>
</filter>

<image x="${x}" y="${y}" width="${w}" height="${h}" href="${avatarUrl}" filter="url(#avtint-${id})" style="image-rendering:pixelated;"/>
```

Isso garante que a foto mude de tom dinamicamente para Verde Matrix, Vermelho Cyberpunk, Âmbar, Violeta ou Branco Monocromático conforme o usuário troca o tema.

### 5.7. Padrão para Tecnologias, Ferramentas & Badges com Logos

Quando o widget renderizar linguagens de programação, ferramentas de workflow ou stacks de tecnologias:

1. **Utilize o `TECH_CATALOG` padrão** de `@/data/techCatalog` e helper `getTechInfo(tech)`.
2. **Suporte obrigatório aos 3 modos de exibição (`displayMode`)**:
   - `both` ("Nome + Logo"): Exibe o ícone SVG de `https://skillicons.dev/icons?i=${iconId}&theme=dark` acompanhado do nome formatado.
   - `logo` ("Apenas Logo"): Exibe apenas o ícone centralizado no chip vetorial.
   - `name` ("Apenas Nome"): Exibe apenas o texto monoespaçado em caixa alta.
3. **No painel de propriedades**:
   - Forneça seletor de modo em 3 colunas (`Nome + Logo`, `Apenas Logo`, `Apenas Nome`).
   - Forneça abas de categoria (_Todas, Linguagens, Frontend, Backend, DevOps_).
   - Inclua campo de busca com ícone `Search` e lista de atalhos rápidos com `max-h-36 overflow-y-auto`.

### 5.8. Botões de Ligar/Desligar (Switch) vs Checkboxes

> [!TIP]
> **Nunca use `<input type="checkbox">` nativo na interface.**  
> Utilize sempre o componente padrão `<Switch checked={value} onChange={(checked) => handleUpdate({ key: checked })} />` de `@/components/ui/Switch` com label clicável para todas as opções de alternância booleana (ex: `showTitle`, `showLed`, `showRef`, `hideBorder`).

### 5.9. Bloqueio ao Perfil do Usuário Ativo (Sem Seleção de Nome de Terceiros)

> [!IMPORTANT]
> **Regra de Identidade do Perfil:**  
> O usuário **NUNCA** pode selecionar outro nome de usuário do GitHub para renderizar nos widgets do seu perfil.  
> Todo widget deve obrigatoriamente utilizar `data.user.login` como identificador padrão do desenvolvedor.  
> **Não inclua** inputs para digitação de nome de usuário alternativo ou listas de sugestões de terceiros no painel de propriedades (`MeuWidgetControls.tsx`).

### 5.10. Animações Específicas vs Painel Global (Regra de Centralização e Presets Quadrados)

> [!IMPORTANT]
> **Regra Obrigatória de Animações Temáticas:**  
> **NUNCA** crie uma nova categoria de animação no menu genérico ou solte botões fora de lugar no painel.  
> Quando uma categoria ou widget tiver animações especiais (ex: animação de contagem de números e preenchimento de barras ASCII, typing effect, radar sweeps, scanline cycles):

1. **Posicionamento no Fim das Configurações**:
   - A seção de animação deve ser posicionada no **final do painel de propriedades** do widget (`MeuWidgetControls.tsx`), logo abaixo de todos os filtros e opções específicas.
2. **Formato de Botões Quadrados de Presets**:
   - Utilize a grade de botões de 2 colunas com o padrão visual de cards quadrados (`flex flex-col items-center gap-0.5 py-2 px-1 rounded-xs text-[10px] font-inter-tight leading-tight`):
     - **Opção 1**: "Sem animação" (ícone `<Ban />`).
     - **Opção 2**: Preset temático da categoria (ex: "Animar Números e Barras" com ícone `<Sparkles />` ou `<Zap />`).
3. **Animação Ativada por Padrão (`animated: true`)**:
   - No renderer e nos controles, o estado padrão deve ser sempre ativo (`config.animated !== false && !forceStatic`). O usuário que adiciona o widget deve ver a animação de entrada funcionando de imediato.
4. **Isolamento de Controles Globais**:
   - Widgets com animações próprias devem ser excluídos do componente genérico `AnimationControls` em `PropertiesPanel.tsx` (via `!selectedWidget.widgetId.startsWith('minha-categoria-')`), mantendo a interface limpa e intuitiva.

### 5.11. Organização em Cards Expansíveis / Accordions Clicáveis

Quando um widget possuir muitas opções e filtros:

1. **Não empilhe dezenas de switches verticalmente**:
   - Agrupe as configurações em **cards compactos com cabeçalhos retráteis** (ex: _Identidade & Informações_, _Métricas do GitHub_, _Top Repositórios_, _Linguagens & Tecnologias_).
2. **Prevenção de Erros de Hidratação (`<button>` aninhado em `<button>`)**:
   - O cabeçalho colapsável do card **deve ser um `<div role="button" tabIndex={0}>`** acessível, e **NUNCA** uma tag `<button>`.
   - Se houver um `<Switch />` ou outro botão no cabeçalho do card, adicione `onClick={(e) => e.stopPropagation()}` no container do botão/switch filho para que clicar nele não dispare a abertura/fechamento do card.

### 5.12. Proibição Estrita de Emojis

> [!CAUTION]
> **Proibição Total de Emojis na Interface e Renderização:**  
> **NUNCA utilize emojis** (ex: `🧠`, `🌙`, `⭐`, `⚡`, `💻`, `🏆`) em títulos, subtítulos, cards da library, painéis de propriedades ou dentro dos arquivos SVG gerados.
>
> - Para elementos de interface: use exclusivamente ícones da biblioteca `lucide-react`.
> - Para símbolos e glifos dentro do SVG: use exclusivamente caracteres ASCII monoespaçados (ex: `▸`, `★`, `>`, `#`) ou ícones vetoriais.

### 5.13. Seletor de Linguagens e Tecnologias com Ícones Visuais

Ao permitir que o usuário selecione ou oculte linguagens/tecnologias:

- **Não use inputs de texto puro**: Forneça um grid visual com ícones (`https://skillicons.dev/icons?i=${id}&theme=dark`) baseado no `TECH_CATALOG` (`@/data/techCatalog`).
- **Abas de Filtragem**:
  - _Do seu Perfil_: Exibe as linguagens reais detectadas no GitHub do usuário com badges clicáveis de status.
  - _Catálogo Completo_: Oferece busca instantânea e permite adicionar/ocultar qualquer stack com um clique.

### 5.14. Padrão Canva de Personalização Obrigatória (Regra 50/50)

> [!IMPORTANT]
> **Um widget bonito sem personalização está apenas 50% pronto.**  
> O propósito do GitAscii é funcionar como um **Canva para perfis GitHub**: o usuário deve conseguir editar textos, ligar/desligar elementos visuais, trocar métricas, reordenar itens e sobrescrever cores com o máximo de liberdade possível, mantendo padrões úteis para quem só adiciona o widget.

#### Regras obrigatórias de UX e Arquitetura de Controles:

1. **Reutilize apenas os elementos nativos do editor** (não crie componentes exclusivos por widget/categoria):
   - **Booleanos / visibilidade**: sempre `<Switch />` dentro de `flex items-center justify-between p-2 bg-graphite rounded-sm border border-graphite` com ícone `lucide-react`. Nunca `<input type="checkbox">`.
   - **Opções curtas (2–5 escolhas)**: botões visuais em grid (`grid-cols-2`, `grid-cols-3`, `grid-cols-4`) com ícones Lucide ou swatches de cor — **nunca `<select>`**.
   - **Coleções visuais** (times, construtores, biomas, paletas, cores de papel/bilhete, acabamentos): tabela/grade visual com miniaturas SVG ou faixas de cor e campo de busca com ícone `Search` quando a lista for longa.
   - **Listas de repositórios / itens do perfil**: lista pesquisável com scroll (`max-h-32` / `max-h-36 overflow-y-auto custom-scrollbar`), opção `Auto` no topo e contagem com ícone `<Star />` (nunca `<select>`).
   - **Quantidades numéricas** (itens exibidos, discos, número de corrida, tamanho): `input type="range"` com rótulo e valor em `font-jetbrains-mono`.
   - **Linguagens ruidosas**: chips de exclusão rápida (`COMMON_LANGUAGES`) com botão `<X />` para remover.

2. **Liberdade granular sobre conteúdo, estrutura e ordem**:
   - **Textos editáveis**: todo título, subtítulo, selo, legenda, chamada ou rodapé visível no SVG deve aceitar override no painel (com placeholder indicando o valor automático).
   - **Visibilidade granular**: cada seção ou ornamento relevante (avatar, gráfico, rodapé, selo, código de barras, animação, métricas individuais) deve poder ser ligado/desligado via `Switch`.
   - **Reordenação de listas e métricas**: quando o widget exibir linhas/colunas de métricas configuráveis (ex: Jornal, Wrapped Share Card, F1 Driver Card, World Directory), ofereça botões `ArrowUp` / `ArrowDown` junto ao `Switch` para o usuário escolher tanto _o que_ aparece quanto _em que ordem_.
   - **Controles condicionais**: esconda inputs/pickers filhos quando a seção pai estiver desligada ou quando o modo ativo não usar aquela opção.

3. **Zero controles mortos no `PropertiesPanel`**:
   - Todo controle visível no painel **precisa** produzir efeito real no SVG.
   - Widgets temáticos com arte própria (`isSelfStyledPack` em `PropertiesPanel.tsx`) devem conectar `backgroundColor` e `accentColor` (e `secondaryColor` quando houver cor de detalhe) como overrides livres sobre a paleta do tema, acompanhados do botão **Restaurar cores do tema**, enquanto escondem toggles genéricos de moldura (`Sem Borda`, `Sem Detalhes (+)`, `Exibir Título`) que não se aplicam àquele objeto.

### 5.15. Internacionalização (i18n) 100% & Fidelidade ao Design System

> [!IMPORTANT]
> **Nunca deixe strings hardcoded ou atalhos bilíngues (`language === 'pt' ? ... : ...` / `say(en, pt)`).**  
> O GitAscii suporta **8 idiomas** (`en`, `pt`, `es`, `fr`, `de`, `it`, `ja`, `zh`) em `src/i18n/locales/`. Todo texto visível de UI — labels, títulos de seção, botões, tooltips (`title`), `aria-label` e placeholders — deve passar por `t('namespace.chave', 'Fallback em inglês')` com **paridade de 100% nas 8 traduções**.

- **Namespaces padronizados**:
  - Controles de painel: `editor.properties.<pack>.<chave>` (reutilize chaves comuns como `editor.properties.stars`, `editor.properties.move_up`, `editor.properties.move_down`, `editor.properties.auto`, `editor.properties.reset_theme_colors`).
  - Sidebar e biblioteca: `editor.sidebar.<chave>` e `widget.catalog.<id>.name` / `widget.catalog.<id>.desc`.
  - Formatação numérica e pluralização: use `Intl.NumberFormat` e variáveis `{var}` do `t(key, fallback, { var })`.
- **Fidelidade estrita ao Design System do Editor**:
  - Use apenas os tokens oficiais do editor (`bg-graphite`, `bg-carbon`, `border-graphite`, `text-chalk`, `text-ash`, `signal-lime`, `text-eyebrow`, `text-note`, `text-caption`, `font-inter-tight`, `font-jetbrains-mono`).
  - Nunca crie componentes wrapper desnecessários (ex.: wrappers redundantes de ícones Lucide), nunca deixe código morto (`{false && ...}`) e não use `<fieldset>/<legend>` ou estilos ad-hoc fora do padrão dos painéis existentes.
  - CSS Modules (`*.module.css`) são permitidos apenas para arte/animação específica dos cards temáticos na sidebar ou modais imersivos do tema — nunca para estilizar controles de `Properties/`.

---

## 6. Estilização Única por Categoria na Library

Ao renderizar os cards de uma categoria na `WidgetLibrary.tsx`, você **DEVE** ir além do básico e implementar **animações de hover avançadas e bonitas** que transmitam a identidade do conjunto. O GitAscii preza por um design impecável, "premium" e dinâmico.

### Exemplos de Identidade Visual Existentes:

| Categoria             | Identidade Visual                          | Efeitos de Hover Obrigatórios                                                                                               |
| :-------------------- | :----------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| **Surveillance**      | CRT terminal 198X, CCTV, scanlines, HUD    | Borda superior com scanlines verdes/azuis piscantes; retículas nos 4 cantos expandindo no hover.                            |
| **Codeweb Aura**      | Aurora boreal, cosmic glow, glassmorphism  | `radial-gradient` orbs ocultos que revelam opacidade no hover; caixas translúcidas. Sem badges `aura`.                      |
| **Control Plane**     | Blueprint técnico, cyber grid, CAD         | SVG de grid no background revelando opacidade no hover; linhas vetoriais brilhantes crescendo nas bordas. Sem badges `sys`. |
| **ASCII Premium Kit** | Terminal hacker monospace alta densidade   | Barra superior estilo janela CLI com comandos dinâmicos, scanlines CRT sutis no hover e prompt com destaque terminal.       |
| **ASCII Profile**     | Terminal retrô monoespaçado, hacker        | Padrões de `repeating-linear-gradient` (scanlines); cantos brilhantes desenhados com bordas expandindo no hover.            |
| **GodProfile**        | Cyberpunk neon, alta densidade de métricas | Sombras profundas (glows coloridos) no hover; bordas de alta opacidade ou efeitos glitchy sutis.                            |

### Estrutura de Card Recomendada com Efeitos (Modelo Control Plane/ASCII):

Sempre envolva seu card em um `group relative overflow-hidden` e inclua `<div>`s absolutas estilizadas para o efeito de fundo no hover.

```tsx
<div
  onClick={() => addWidget(item.id)}
  className="group relative border border-thematic/30 hover:border-thematic/60 bg-thematic-bg hover:bg-thematic-hover transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] rounded-xs cursor-pointer shadow-xs hover:-translate-y-0.5 overflow-hidden hover:shadow-[0_4px_15px_rgba(THEMATIC_COLOR,0.15)] flex flex-col"
>
  <div
    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
    style={{
      backgroundImage:
        'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(THEMA_R, THEMA_G, THEMA_B, 0.05) 2px, rgba(THEMA_R, THEMA_G, THEMA_B, 0.05) 4px)',
    }}
  />
  <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-thematic scale-y-0 group-hover:scale-y-100 origin-top transition-transform duration-300 shadow-[0_0_8px_rgba(THEMATIC_COLOR,0.8)] z-20" />

  <div className="flex items-center gap-3 relative z-10 p-3">
    <div className="p-2 bg-thematic-dark backdrop-blur-xs border border-thematic/40 text-thematic-light group-hover:text-thematic transition-all duration-300 shrink-0">
      <Icon size={16} />
    </div>
    <div>
      <h4 className="font-mono font-medium text-[11px] text-thematic-light group-hover:text-thematic transition-colors duration-300">
        {item.name}
      </h4>
      <p className="font-mono text-[9px] text-thematic-muted group-hover:text-thematic-light transition-colors line-clamp-1 mt-0.5">
        {item.desc}
      </p>
    </div>
  </div>
</div>
```

> **Atenção:** Evite utilizar badges fixos que poluem o visual (como "aura" ou "sys"). Use as cores, o grid e o comportamento de animação do card para transmitir a identidade da categoria.

---

## 7. Checklist Obrigatório de Entrega

Antes de considerar um novo widget ou categoria concluído, execute esta verificação:

- [ ] **ID & Constantes**: Registrado em `WIDGET_IDS` e `WIDGET_CATALOG`.
- [ ] **Default Size**: `defaultSize` definido exatamente conforme o design do conteúdo (sem margens extras ou _letterboxing_).
- [ ] **Renderer Isolado**: Código SVG limpo, sem tags HTML inválidas dentro do SVG.
- [ ] **Isolamento de CSS & Fontes**: Todo `<style>` e `@keyframes` dentro do SVG é estritamente escopado com `#${id}` (sem seletores nus como `text`, `tspan` ou `.classe-generica`).
- [ ] **Cores Centralizadas no Topo**: Controles de cor (primária, secundária, fundo, borda, texto e presets de temas) residem no topo em `PropertiesPanel.tsx`, sem duplicações em `MeuWidgetControls.tsx`.
- [ ] **Animação na Posição Correta**: Animações específicas ficam no final do painel de propriedades, em botões quadrados de presets e ativadas por padrão (`animated !== false`).
- [ ] **Sem Emojis**: 100% livre de emojis (`🧠`, `🌙`, `⭐`, etc.), utilizando ícones `lucide-react` na UI e símbolos limpos no SVG.
- [ ] **Sem Erros de Hidratação**: Accordions e cards colapsáveis usam `<div role="button">` em vez de `<button>` quando contêm `<Switch />` ou botões filhos.
- [ ] **Seletor de Linguagens Visual**: Stacks e linguagens selecionáveis usam o grid com ícones de `skillicons.dev` / `TECH_CATALOG`.
- [ ] **Filtros Granulares em Accordions**: Toggles organizados em seções colapsáveis limpas.
- [ ] **Tinting Dinâmico de Fotos**: Imagens/avatares usam matriz de filtro SVG dinâmica derivada de `${rNorm}, ${gNorm}, ${bNorm}` (sem `hue-rotate` estático).
- [ ] **Tech Stack & Badges**: Widgets de ferramentas/skills suportam `displayMode` (`both`, `logo`, `name`) e ícones de `skillicons.dev`.
- [ ] **Identidade do Perfil Travada**: O widget consome exclusivamente `data.user.login` do perfil ativo sem permitir seleção de terceiros.
- [ ] **Padrão Canva de Personalização**: Todos os textos, seções, ornamentos e métricas relevantes são editáveis ou ligáveis/desligáveis; listas de métricas suportam reordenação (`↑`/`↓`); controles adaptados ao tipo de dado (swatches, tabelas visuais, sliders, pickers pesquisáveis — sem `<select>` em opções curtas).
- [ ] **Zero Controles Mortos**: Todo `ColorPicker`, `Switch` e input exibido no `PropertiesPanel` altera de fato o SVG gerado; widgets temáticos conectam overrides de cor e ocultam controles genéricos de moldura que não utilizam.
- [ ] **i18n 100% nos 8 Idiomas**: Zero strings hardcoded ou `language === 'pt'` na UI; todas as chaves novas (`t(...)`), `aria-label`, `title` e placeholders existem com paridade total em `en`, `pt`, `es`, `fr`, `de`, `it`, `ja` e `zh`.
- [ ] **Fidelidade ao Design System**: Apenas primitivos e tokens do editor (`Switch`, `ColorPicker`, `lucide-react`, `bg-graphite`, `text-eyebrow`, `signal-lime`), sem componentes wrappers redundantes ou código morto.
- [ ] **Switches Vetoriais**: Todas as opções booleanas usam o componente `<Switch />` em vez de `<input type="checkbox">`.
- [ ] **Auto-Resize sem History Pollution**: Mudanças estruturais ajustam a altura com `recordHistory: false`.
- [ ] **Scroll em Listas Longas**: Containers de seleção têm `max-h` com scroll customizado.
- [ ] **Tooltip & Preview**: `WidgetPreviewTooltip` exibe a proporção correta no hover da library sem vazar estilos.
- [ ] **API de Exportação**: Rota `[profileSlug]` possui dimensões de fallback para o novo widget.
- [ ] **Estilo Temático**: A categoria possui estilo visual condizente e diferenciado na sidebar.
