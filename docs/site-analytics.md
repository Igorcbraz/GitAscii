# Medição do site e funil Pro

Este plano mede o uso do editor e as compras do GitAscii Pro. A telemetria dos perfis README em `/pro/analytics` segue um fluxo próprio.

## Configuração

1. Configure `NEXT_PUBLIC_GA_MEASUREMENT_ID` para carregar GA4 em todas as páginas com consentimento `granted` por padrão. Microsoft Clarity continua condicionado ao consentimento do usuário. O site envia `page_view` manualmente. No fluxo de dados web do GA4, abra **Medição otimizada → Visualizações de página → Configurações avançadas** e desative as visualizações baseadas em mudanças no histórico do navegador. Revise também a captura automática de interações com formulários, links externos e pesquisa do site para evitar coleta de campos e URLs inseridos por visitantes. O GA4 gera `first_visit` e `session_start` automaticamente. [Documentação de visualizações de página do GA4](https://developers.google.com/analytics/devguides/collection/ga4/views)
2. Configure `GA_MEASUREMENT_PROTOCOL_API_SECRET` **apenas no servidor** para receber `purchase`, `checkout_expired` e `checkout_payment_failed` a partir de webhooks Stripe. Crie o segredo em GA4 → Administrador → Fluxos de dados → seu fluxo web → Segredos da API do Measurement Protocol.
3. Confirme que o endpoint `/api/webhooks/stripe` recebe `checkout.session.completed`, `checkout.session.expired` e `payment_intent.payment_failed`. O webhook já exige assinatura. O Stripe é a fonte de verdade da compra; retorno à página `/pro?checkout=success` não cria uma venda no GA4.
4. Em GA4, marque `purchase` como evento principal. Crie dimensões de escopo evento para `checkout_provider`, `entry_point`, `reason`, `failure_reason`, `stage`, `location` e `destination` se quiser usá-las nas explorações. `currency`, `value`, `items` e `transaction_id` são parâmetros de comércio eletrônico.
5. Monte uma exploração de funil com `view_item` → `begin_checkout` → `checkout_opened` → `purchase`; segmente por origem de tráfego, dispositivo e país. Compare `checkout_cancelled`, `checkout_expired`, `checkout_error` e `checkout_feedback` fora do funil de compras.
6. Monte uma exploração do editor com `editor_opened` → `template_selected` ou `widget_added` → `publish_started` → `publish_profile`. Segmente por `source` e compare falhas por `reason`. Use `first_publication=true` para acompanhar a primeira publicação do perfil.

## Eventos implementados

| Evento                    | Gatilho                                       | Significado                                                                                                                       |
| ------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`               | entrada e mudança de rota                     | As rotas do editor são agrupadas em `/editor` e os parâmetros de campanha válidos são preservados.                                |
| `cta_clicked`             | CTA instrumentado na landing                  | Interesse por origem do CTA e destino.                                                                                            |
| `open_editor`             | envio do formulário do hero                   | Início da navegação para o editor.                                                                                                |
| `editor_opened`           | chegada à rota do editor                      | `source` identifica o hero, as galerias ou o acesso direto.                                                                       |
| `editor_time`             | mudança de rota, ocultação ou saída do editor | Tempo visível no editor em `duration_seconds`. Some os intervalos para obter o total.                                             |
| `template_selected`       | aplicação de um template                      | Template aplicado no onboarding, a partir da galeria ou no editor.                                                                |
| `widget_added`            | inclusão de um widget no layout               | Widget adicionado no editor ou a partir da galeria.                                                                               |
| `editor_load_failed`      | falha ao carregar o perfil no editor          | `reason` separa perfil inexistente de falha de carregamento.                                                                      |
| `editor_recovery`         | ação na tela de erro                          | Nova tentativa, busca ou abertura do editor em branco.                                                                            |
| `publish_started`         | clique para publicar no GitHub                | Tentativa de publicar o README, inclusive quando o fluxo exige conexão com o GitHub.                                              |
| `publish_failed`          | publicação interrompida                       | `reason` identifica autenticação, instalação do app, limite de perfis ou falha da solicitação.                                    |
| `publish_profile`         | resposta de sucesso da publicação GitHub      | Publicação confirmada, com `widgets_count`, `profile_type` e `first_publication`.                                                 |
| `view_item`               | paywall Pro exibido                           | Oferta vista, identificada pelo item.                                                                                             |
| `begin_checkout`          | clique para adquirir Pro                      | Intenção de compra, antes de login ou requisição, identificada pelo item.                                                         |
| `checkout_opened`         | URL de checkout recebida                      | Redirecionamento iniciado para Stripe ou checkout externo. Não comprova que a página externa carregou.                            |
| `checkout_error`          | falha ao criar a sessão                       | Erro técnico anterior ao checkout.                                                                                                |
| `checkout_cancelled`      | retorno do botão de cancelamento Stripe       | A pessoa voltou voluntariamente ao site; não representa todo abandono.                                                            |
| `checkout_feedback`       | resposta opcional após cancelamento           | Motivo declarado, em categorias fixas; ausência de resposta fica desconhecida.                                                    |
| `checkout_expired`        | webhook assinado Stripe                       | Sessão de checkout expirou sem concluir. Expiração ocorre depois do prazo definido no Stripe, não no instante em que a aba fecha. |
| `checkout_payment_failed` | webhook assinado Stripe                       | Tentativa de pagamento falhou, com `failure_reason` vindo de um código Stripe. A pessoa ainda pode tentar novamente e comprar.    |
| `purchase`                | webhook assinado com `payment_status=paid`    | Compra confirmada. `transaction_id` é o ID da sessão Stripe e o valor vem do Stripe.                                              |

## Atribuição e limites

O navegador envia `client_id` e `session_id` do GA4 ao criar a sessão Stripe quando GA4 está ativo. O servidor valida esses identificadores e os associa à sessão Stripe; o webhook usa os mesmos dados para vincular compra e expiração ao tráfego de origem. Não envie email, nome de usuário, detalhes do cartão ou texto livre ao GA4. O segredo do Measurement Protocol nunca vai para o navegador.

`view_item` e `begin_checkout` não enviam valor: o preço exibido pode variar por idioma, enquanto a seleção final de preço ocorre no servidor. Somente `purchase` contabiliza receita com o total e a moeda confirmados pelo Stripe.

Sessões criadas antes da configuração do segredo não geram eventos de webhook no GA4. Checkouts externos configurados por `PRO_CHECKOUT_URL`/`STRIPE_CHECKOUT_URL` não têm sessão Stripe criada por este código e, portanto, não fornecem `purchase` nem `checkout_expired` por este fluxo. A taxa de abandono do Stripe deve ser calculada por coortes de sessões, após aguardar expiração, e comparada com as vendas reais no Stripe. `checkout_opened` indica redirecionamento; não prova que o Stripe carregou. `checkout_feedback` mede apenas quem cancelou, retornou e respondeu, então não representa todos os motivos de perda.

O envio do webhook para GA4 é de melhor esforço: falhas são registradas no servidor sem bloquear a concessão de acesso Pro. Reconcilie periodicamente o número de compras do GA4 com o Stripe; o Stripe permanece a fonte de verdade financeira.

## Validação antes de publicar

Use ambiente de teste Stripe e propriedade GA4 de teste. Verifique uma única `page_view` por rota, um intervalo de `editor_time` ao alternar de aba, a aplicação efetiva de um template ou widget da galeria e `publish_profile` após o GitHub confirmar a publicação. Em seguida, confira `view_item` na oferta Pro, `begin_checkout` e `checkout_opened` ao clicar, `checkout_cancelled` no retorno e `checkout_feedback` após escolher uma opção. Confirme `purchase` pelo webhook de pagamento e `checkout_expired` pelo webhook de expiração, sem duplicação quando o Stripe reenviar o mesmo evento. Compare o total de `purchase` com o Stripe por `transaction_id`. Em localhost, o provedor registra eventos no console e não configura a tag para enviar eventos.
