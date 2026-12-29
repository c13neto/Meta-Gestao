# 🛠️ Guia Prático: Planejamento Completo pelo Git & GitHub

Este guia explica **passo a passo** como executar o fluxo **Recomendado (Completo)** de planejamento e engenharia diretamente pelo Git e GitHub para o repositório **`c13neto/Meta-Gestao`** na branch **`main`**.

---

## 1. Como o Fluxo Funciona (Os 4 Pilares)

| Pilar | Papel no Fluxo |
| :--- | :--- |
| **1. Pasta `docs/` (Markdown + Mermaid)** | Fonte única da verdade do projeto. Cada unidade (`1.1` a `5.5`) vira um arquivo `.md` versionado, com diagramas renderizados nativamente pelo GitHub. |
| **2. 5 Milestones no GitHub** | Uma Milestone para cada Fase (1 a 5). O GitHub calcula automaticamente a barra de progresso (`% concluído`) conforme você fecha as Issues daquela fase. |
| **3. 22 Issues no GitHub** | Uma Issue por unidade (`[1.1]` até `[5.5]`) com o checklist exato dos entregáveis obrigatórios. Garante que nada fique pela metade. |
| **4. Pull Requests / Commits vinculados (`Closes #N`)** | Cada entrega finalizada referencia e fecha automaticamente a Issue correspondente na `main`, avançando a barra da Milestone. |

> **Regra de ouro:** Só avance para a próxima unidade (ex.: `1.2`) depois que a entrega anterior (`1.1`) estiver revisada, salva na `main` e com a Issue fechada.

---

## 2. Pré-requisito: Autenticar o GitHub CLI (`gh`)

O `gh` já está instalado na sua máquina. Para criar Milestones, Issues e Pull Requests direto do terminal, faça login uma única vez:

```bash
gh auth login
```

Durante o assistente interativo, selecione:
1. `GitHub.com`
2. `HTTPS`
3. `Yes` (autenticar Git com suas credenciais do GitHub)
4. `Login with a web browser` (copie o código exibido e autorize no navegador)

Confirme que funcionou:

```bash
gh auth status
```

---

## 3. Criando Labels, 5 Milestones e 22 Issues no GitHub

Você pode criar manualmente pela interface web do GitHub (**Issues → Milestones → New milestone** e depois **New issue**), **ou** rodar os comandos abaixo na raiz do repositório para criar tudo automaticamente em segundos:

### 3.1. Criar Labels por Fase

```bash
REPO="c13neto/Meta-Gestao"

gh label create "planejamento" --repo "$REPO" --color "0E8A16" --description "Entregável de planejamento" --force
gh label create "fase-1-escopo" --repo "$REPO" --color "B60205" --description "Fase 1: Escopo e Requisitos (Crítica)" --force
gh label create "fase-2-ux" --repo "$REPO" --color "D93F0B" --description "Fase 2: UX e Prototipação (Alta)" --force
gh label create "fase-3-arquitetura" --repo "$REPO" --color "FBCA04" --description "Fase 3: Modelagem Lógica e Arquitetura (Alta)" --force
gh label create "fase-4-dados" --repo "$REPO" --color "5319E7" --description "Fase 4: Modelagem de Dados (Crítica)" --force
gh label create "fase-5-infra" --repo "$REPO" --color "006B75" --description "Fase 5: Infraestrutura e Operação" --force
```

### 3.2. Criar as 5 Milestones

```bash
REPO="c13neto/Meta-Gestao"

gh api "repos/$REPO/milestones" -f title="Fase 1: Escopo e Requisitos" -f description="Prioridade Crítica — Unidades 1.1 a 1.5"
gh api "repos/$REPO/milestones" -f title="Fase 2: UX e Prototipação" -f description="Prioridade Alta — Unidades 2.1 a 2.4"
gh api "repos/$REPO/milestones" -f title="Fase 3: Modelagem Lógica e Arquitetura" -f description="Prioridade Alta — Unidades 3.1 a 3.5"
gh api "repos/$REPO/milestones" -f title="Fase 4: Modelagem de Dados" -f description="Prioridade Crítica para Persistência — Unidades 4.1 a 4.3"
gh api "repos/$REPO/milestones" -f title="Fase 5: Infraestrutura e Operação" -f description="Prioridade Operacional — Unidades 5.1 a 5.5"
```

### 3.3. Criar as 22 Issues (vinculadas às Milestones)

```bash
REPO="c13neto/Meta-Gestao"

# --- FASE 1 ---
gh issue create --repo "$REPO" --milestone "Fase 1: Escopo e Requisitos" --label "planejamento,fase-1-escopo" \
  --title "[1.1] Escopo e Limites do MVP" \
  --body "## Entregáveis (docs/01-escopo-e-requisitos/1.1-escopo-mvp.md)
- [ ] Objetivo central do sistema em uma frase
- [ ] Lista de módulos da primeira versão (MVP)
- [ ] Lista explícita do que está fora do escopo inicial"

gh issue create --repo "$REPO" --milestone "Fase 1: Escopo e Requisitos" --label "planejamento,fase-1-escopo" \
  --title "[1.2] Atores e Perfis de Acesso" \
  --body "## Entregáveis (docs/01-escopo-e-requisitos/1.2-atores-e-perfis.md)
- [ ] Nome de cada perfil e sistemas externos
- [ ] Responsabilidades de cada perfil
- [ ] Matriz de permissões (ver, criar, editar, excluir)"

gh issue create --repo "$REPO" --milestone "Fase 1: Escopo e Requisitos" --label "planejamento,fase-1-escopo" \
  --title "[1.3] Requisitos Funcionais (RF)" \
  --body "## Entregáveis (docs/01-escopo-e-requisitos/1.3-requisitos-funcionais.md)
- [ ] Lista numerada (RF01, RF02...) agrupada por módulo
- [ ] Escrita com verbo de ação e ator responsável por cada ação"

gh issue create --repo "$REPO" --milestone "Fase 1: Escopo e Requisitos" --label "planejamento,fase-1-escopo" \
  --title "[1.4] Regras de Negócio (RN)" \
  --body "## Entregáveis (docs/01-escopo-e-requisitos/1.4-regras-de-negocio.md)
- [ ] Regras objetivas (se X, então Y)
- [ ] Validações, cálculos, restrições e exceções mapeadas"

gh issue create --repo "$REPO" --milestone "Fase 1: Escopo e Requisitos" --label "planejamento,fase-1-escopo" \
  --title "[1.5] Requisitos Não Funcionais (RNF)" \
  --body "## Entregáveis (docs/01-escopo-e-requisitos/1.5-requisitos-nao-funcionais.md)
- [ ] Segurança (RBAC, criptografia/LGPD)
- [ ] Integridade (soft delete, auditoria)
- [ ] Performance, responsividade e disponibilidade"

# --- FASE 2 ---
gh issue create --repo "$REPO" --milestone "Fase 2: UX e Prototipação" --label "planejamento,fase-2-ux" \
  --title "[2.1] Fluxo de Usuário (User Flow)" \
  --body "## Entregáveis (docs/02-ux-e-prototipacao/2.1-user-flow.md)
- [ ] Fluxograma Mermaid cobrindo entrada, decisões, caminho feliz e erros/bloqueios"

gh issue create --repo "$REPO" --milestone "Fase 2: UX e Prototipação" --label "planejamento,fase-2-ux" \
  --title "[2.2] Wireframe (Baixa Fidelidade)" \
  --body "## Entregáveis (docs/02-ux-e-prototipacao/2.2-wireframes.md)
- [ ] Esqueleto de todas as telas do User Flow com campos, tabelas, filtros e botões reais"

gh issue create --repo "$REPO" --milestone "Fase 2: UX e Prototipação" --label "planejamento,fase-2-ux" \
  --title "[2.3] Guia de Estilo (Design System Básico)" \
  --body "## Entregáveis (docs/02-ux-e-prototipacao/2.3-guia-de-estilo.md)
- [ ] Paleta de cores (incluindo status: sucesso, alerta, erro)
- [ ] Tipografia, espaçamentos e estados básicos de componentes"

gh issue create --repo "$REPO" --milestone "Fase 2: UX e Prototipação" --label "planejamento,fase-2-ux" \
  --title "[2.4] Protótipo Visual (Alta Fidelidade)" \
  --body "## Entregáveis (docs/02-ux-e-prototipacao/2.4-prototipo-visual.md)
- [ ] Telas definitivas (desktop/mobile) conectadas simulando as jornadas principais"

# --- FASE 3 ---
gh issue create --repo "$REPO" --milestone "Fase 3: Modelagem Lógica e Arquitetura" --label "planejamento,fase-3-arquitetura" \
  --title "[3.1] Diagrama de Caso de Uso (UML)" \
  --body "## Entregáveis (docs/03-modelagem-e-arquitetura/3.1-casos-de-uso.md)
- [ ] Atores fora da fronteira, casos de uso internos e relações <<include>> / <<extend>>"

gh issue create --repo "$REPO" --milestone "Fase 3: Modelagem Lógica e Arquitetura" --label "planejamento,fase-3-arquitetura" \
  --title "[3.2] Diagrama de Atividades (UML)" \
  --body "## Entregáveis (docs/03-modelagem-e-arquitetura/3.2-diagrama-atividades.md)
- [ ] Fluxos com início, decisões, ações paralelas e fim para processos críticos"

gh issue create --repo "$REPO" --milestone "Fase 3: Modelagem Lógica e Arquitetura" --label "planejamento,fase-3-arquitetura" \
  --title "[3.3] Diagrama de Sequência (UML)" \
  --body "## Entregáveis (docs/03-modelagem-e-arquitetura/3.3-diagrama-sequencia.md)
- [ ] Participantes e troca de mensagens ordenada para operações sensíveis/integrações"

gh issue create --repo "$REPO" --milestone "Fase 3: Modelagem Lógica e Arquitetura" --label "planejamento,fase-3-arquitetura" \
  --title "[3.4] Arquitetura Macro" \
  --body "## Entregáveis (docs/03-modelagem-e-arquitetura/3.4-arquitetura-macro.md)
- [ ] Escolha da stack e padrão arquitetural
- [ ] Diagrama macro conectando cliente, servidor, banco e serviços externos"

gh issue create --repo "$REPO" --milestone "Fase 3: Modelagem Lógica e Arquitetura" --label "planejamento,fase-3-arquitetura" \
  --title "[3.5] Contratos de API" \
  --body "## Entregáveis (docs/03-modelagem-e-arquitetura/3.5-contratos-api.md)
- [ ] Endpoints, métodos HTTP, payloads JSON, códigos de erro e autenticação por rota"

# --- FASE 4 ---
gh issue create --repo "$REPO" --milestone "Fase 4: Modelagem de Dados" --label "planejamento,fase-4-dados" \
  --title "[4.1] Diagrama Entidade-Relacionamento (DER)" \
  --body "## Entregáveis (docs/04-modelagem-de-dados/4.1-der.md)
- [ ] Entidades, atributos principais e cardinalidades (1:1, 1:N, N:N) em Mermaid erDiagram"

gh issue create --repo "$REPO" --milestone "Fase 4: Modelagem de Dados" --label "planejamento,fase-4-dados" \
  --title "[4.2] Schema Físico do Banco (Database Schema)" \
  --body "## Entregáveis (docs/04-modelagem-de-dados/4.2-schema-fisico.md)
- [ ] Tabelas, tipos exatos, PK, FK, NOT NULL, UNIQUE, colunas de controle e índices"

gh issue create --repo "$REPO" --milestone "Fase 4: Modelagem de Dados" --label "planejamento,fase-4-dados" \
  --title "[4.3] Dicionário de Dados e Políticas de Acesso" \
  --body "## Entregáveis (docs/04-modelagem-de-dados/4.3-dicionario-e-politicas.md)
- [ ] Descrição de campos ambíguos, enums, dados sensíveis (LGPD) e políticas de acesso/RLS"

# --- FASE 5 ---
gh issue create --repo "$REPO" --milestone "Fase 5: Infraestrutura e Operação" --label "planejamento,fase-5-infra" \
  --title "[5.1] Hospedagem e Rede" \
  --body "## Entregáveis (docs/05-infraestrutura-e-operacao/5.1-hospedagem-e-rede.md)
- [ ] Provedores/servidores, domínio/DNS, SSL (HTTPS) e limites/cotas do plano"

gh issue create --repo "$REPO" --milestone "Fase 5: Infraestrutura e Operação" --label "planejamento,fase-5-infra" \
  --title "[5.2] Segurança e Credenciais" \
  --body "## Entregáveis (docs/05-infraestrutura-e-operacao/5.2-seguranca-e-credenciais.md)
- [ ] Variáveis de ambiente (.env.example), firewall/portas, tokens e separação dev/prod"

gh issue create --repo "$REPO" --milestone "Fase 5: Infraestrutura e Operação" --label "planejamento,fase-5-infra" \
  --title "[5.3] Backup e Recuperação" \
  --body "## Entregáveis (docs/05-infraestrutura-e-operacao/5.3-backup-e-recuperacao.md)
- [ ] Rotina de backup automático, local externo e procedimento testado de restauração"

gh issue create --repo "$REPO" --milestone "Fase 5: Infraestrutura e Operação" --label "planejamento,fase-5-infra" \
  --title "[5.4] Logs e Monitoramento" \
  --body "## Entregáveis (docs/05-infraestrutura-e-operacao/5.4-logs-e-monitoramento.md)
- [ ] Registro de erros, trilha de auditoria e alertas de disponibilidade"

gh issue create --repo "$REPO" --milestone "Fase 5: Infraestrutura e Operação" --label "planejamento,fase-5-infra" \
  --title "[5.5] Padronização de Deploy (CI/CD)" \
  --body "## Entregáveis (docs/05-infraestrutura-e-operacao/5.5-ci-cd.md)
- [ ] Estratégia de branches, comandos de build/teste/migração e empacotamento (Docker/scripts)"
```

---

## 4. Ciclo Diário para Cada Unidade (1.1 até 5.5)

Você pode trabalhar de duas formas — ambas fecham a Issue automaticamente no GitHub ao usar `Closes #<N>`:

### Opção A — Direto na `main` (mais simples, sem criar branches extras)

```bash
# 1. Edite o arquivo da unidade (ex.: docs/01-escopo-e-requisitos/1.2-atores-e-perfis.md)
#    e marque [x] em docs/README.md

# 2. Faça commit referenciando a Issue correspondente (ex.: Issue #2)
git add docs/
git commit -m "docs(1.2): define atores e matriz de permissões (Closes #2)"
git push origin main
```

Ao fazer o `git push` na `main` com `Closes #2` na mensagem do commit, o GitHub **fecha automaticamente a Issue `#2`** e atualiza a porcentagem da Milestone!

### Opção B — Via Branch + Pull Request (recomendado para revisão formal)

```bash
# 1. Crie uma branch temporária para a unidade
git checkout -b docs/1.2-atores-e-perfis

# 2. Edite o arquivo da unidade e marque [x] em docs/README.md
git add docs/
git commit -m "docs(1.2): define atores e matriz de permissões"
git push -u origin docs/1.2-atores-e-perfis

# 3. Abra o Pull Request vinculando a Issue
gh pr create \
  --base main \
  --title "docs(1.2): Atores e Perfis de Acesso" \
  --body "Fecha a unidade 1.2 da Fase 1.\n\nCloses #2"

# 4. Após revisar, faça merge e apague a branch temporária automaticamente
gh pr merge --squash --delete-branch
git checkout main && git pull origin main
```

---

## 5. Diagramas Nativos no GitHub (Mermaid)

O GitHub renderiza blocos ` ```mermaid ` diretamente nos arquivos `.md` e Pull Requests:

- **2.1 User Flow / 3.2 Atividades / 3.4 Arquitetura:** use `flowchart TD` ou `flowchart LR`
- **3.3 Diagrama de Sequência:** use `sequenceDiagram`
- **4.1 DER:** use `erDiagram`

Para **2.2 Wireframes** e **2.4 Protótipo Visual**, você pode usar Markdown/ASCII, HTML navegável ou exportar imagens do Excalidraw/Figma para `docs/02-ux-e-prototipacao/assets/` e referenciá-las no `.md`.
