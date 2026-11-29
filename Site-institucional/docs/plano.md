# Plano de implementação — Dashboard "Saúde" (sem git)

Este documento descreve o plano final para corrigir e manter a página "Saúde" consumindo exclusivamente a rota backend `/api/saude`, sem qualquer uso de mocks locais.

## Diagnóstico

- `GET /api/saude?region=indice` respondia `200`, mas com JSON sem `regioes`.
- Causa: `src/controllers/saudeController.js` normalizava toda resposta para `{ kpis, grafico_horas, servidores, indice }`, descartando `gerado_em` e `regioes` do `indice.json`.
- Consequência: `fetchRegions()` no front recebia `json.regioes === undefined` e retornava `[]`, deixando apenas a opção padrão "Todas as regiões".

## Decisões

- Back-end deve devolver o `indice.json` **cru** do S3 para `region=indice`.
- Front deve manter fallback legado `json.indice?.regioes` durante a transição.
- Incluir "Atualizado há X min" e banner de `dados_defasados`.
- Nenhuma criação de branch e nenhum push.

## Alterações

### 1) Back-end — `src/controllers/saudeController.js`

- Detectar tipo do JSON após `getObjectJson()`:
  - `region === "indice"` ou `fileParam === "indice.json"` ou `Array.isArray(json?.regioes)`.
- Se for índice: `return res.status(200).json(json)` (JSON cru do bucket).
- Se for painel: normalizar preservando metadados:
  - `regiao`, `gerado_em`, `dados_defasados`, `kpis`, `grafico_horas`, `servidores`.
- Remover `indice: json.indice ?? {}` da resposta de painel.
- Manter:
  - `companyId` somente via token (`req.usuario.empresa_id`).
  - Chave S3 `client/saude_infraestrutura/empresa=<id>/...`.
  - Uma única rota `GET /api/saude?region=...`.
- Não enviar `companyId` em nenhuma requisição do front.

### 2) Front — `public/js/saude.js`

- `fetchRegions()`:
  - Aceitar `json.regioes` (novo formato).
  - Aceitar `json.indice?.regioes` (fallback legado).
  - Guardar `state.indiceGeradoEm`.
- `loadRegion()`:
  - Guardar `state.painel` com `regiao`, `geradoEm`, `dadosDefasados`.
  - Atualizar `#saude-atualizado` com "Atualizado há X min".
  - Mostrar/ocultar `#saude-stale-banner` conforme `dados_defasados`.
- Manter:
  - Fonte única `/api/saude` com `credentials: 'include'` e `cache: 'no-store'`.
  - Seletor de região, busca com debounce 300ms, filtro por status.
  - Polling a cada 15 minutos quando a aba estiver visível.
  - Botão de refresh.
  - Redirecionamento para `/pages/login.html` em 401.
  - Mensagens para 403, 404 e 5xx.
  - Cores obtidas via variáveis CSS.

### 3) HTML — `public/pages/dashboard/saude.html`

- Garantir presença de:
  - `select#saude-region`
  - `input#sv-search` / `data-sv-search`
  - `button#saude-refresh`
  - `select#servers-filter`
  - `tbody[data-servers-list]`
  - `data-kpi-*`, `canvas#saude-donut`, `canvas#saude-evolucao-chart`
- Adicionar:
  - `<span id="saude-atualizado" class="text-sm text-muted">—</span>`
  - `<div id="saude-stale-banner" ... hidden>Dados defasados: o pipeline não produziu leituras recentes.</div>`
- Manter scripts CDN de Chart.js e Phosphor Icons e `<script src="/js/saude.js"></script>`.

## Validação

1. `GET /api/saude?region=indice` → `200` com `regioes.length === 3`.
2. Seletor mostra: Todas as regiões / Norte / Sul.
3. Troca de região gera request `?region=<slug>` e atualiza gráficos/KPIs/tabela.
4. Busca e filtro de status funcionam localmente.
5. Refresh manual e polling funcionam.
6. Nenhuma requisição contém `companyId`.
7. 401 redireciona para login; 403/404/5xx exibem mensagem.
8. `Atualizado há X min` e banner de defasagem aparecem conforme metadados.

## Observações

- Nenhuma operação Git remota (branch/push/PR).
- Mock local já removido anteriormente (`public/data/mock-saude.json`).
