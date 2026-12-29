# 📚 Planejamento de Engenharia — Meta Gestão

Este diretório centraliza todo o planejamento da reconstrução do **Meta Gestão** seguindo a ordem estrita de execução e prioridade: **só se avança para a próxima unidade quando a entrega da anterior estiver revisada e fechada**.

> **Como operar este fluxo no Git e GitHub (Milestones, Issues, Branches e PRs):** consulte o guia completo em [`GUIA-FLUXO-GIT-GITHUB.md`](./GUIA-FLUXO-GIT-GITHUB.md).

---

## 🧭 Mapa de Fases e Progresso (22 Unidades)

### Fase 1: Escopo e Requisitos *(Prioridade Crítica)*
- [ ] **1.1.** [Escopo e Limites do MVP](./01-escopo-e-requisitos/1.1-escopo-mvp.md) — 🔄 *Rascunho inicial pronto para revisão*
- [ ] **1.2.** Atores e Perfis de Acesso (`01-escopo-e-requisitos/1.2-atores-e-perfis.md`) — ⬜ *Bloqueada pela 1.1*
- [ ] **1.3.** Requisitos Funcionais — RF (`01-escopo-e-requisitos/1.3-requisitos-funcionais.md`) — ⬜ *Pendente*
- [ ] **1.4.** Regras de Negócio — RN (`01-escopo-e-requisitos/1.4-regras-de-negocio.md`) — ⬜ *Pendente*
- [ ] **1.5.** Requisitos Não Funcionais — RNF (`01-escopo-e-requisitos/1.5-requisitos-nao-funcionais.md`) — ⬜ *Pendente*

### Fase 2: UX e Prototipação *(Prioridade Alta)* — [`02-ux-e-prototipacao/`](./02-ux-e-prototipacao/)
- [ ] **2.1.** Fluxo de Usuário — User Flow (`2.1-user-flow.md`)
- [ ] **2.2.** Wireframe — Baixa Fidelidade (`2.2-wireframes.md`)
- [ ] **2.3.** Guia de Estilo — Design System Básico (`2.3-guia-de-estilo.md`)
- [ ] **2.4.** Protótipo Visual — Alta Fidelidade (`2.4-prototipo-visual.md`)

### Fase 3: Modelagem Lógica e Arquitetura *(Prioridade Alta)* — [`03-modelagem-e-arquitetura/`](./03-modelagem-e-arquitetura/)
- [ ] **3.1.** Diagrama de Caso de Uso — UML (`3.1-casos-de-uso.md`)
- [ ] **3.2.** Diagrama de Atividades — UML (`3.2-diagrama-atividades.md`)
- [ ] **3.3.** Diagrama de Sequência — UML (`3.3-diagrama-sequencia.md`)
- [ ] **3.4.** Arquitetura Macro (`3.4-arquitetura-macro.md`)
- [ ] **3.5.** Contratos de API (`3.5-contratos-api.md`)

### Fase 4: Modelagem de Dados *(Prioridade Crítica para Persistência)* — [`04-modelagem-de-dados/`](./04-modelagem-de-dados/)
- [ ] **4.1.** Diagrama Entidade-Relacionamento — DER (`4.1-der.md`)
- [ ] **4.2.** Schema Físico do Banco (`4.2-schema-fisico.md`)
- [ ] **4.3.** Dicionário de Dados e Políticas de Acesso (`4.3-dicionario-e-politicas.md`)

### Fase 5: Infraestrutura e Operação *(Prioridade Operacional)* — [`05-infraestrutura-e-operacao/`](./05-infraestrutura-e-operacao/)
- [ ] **5.1.** Hospedagem e Rede (`5.1-hospedagem-e-rede.md`)
- [ ] **5.2.** Segurança e Credenciais (`5.2-seguranca-e-credenciais.md`)
- [ ] **5.3.** Backup e Recuperação (`5.3-backup-e-recuperacao.md`)
- [ ] **5.4.** Logs e Monitoramento (`5.4-logs-e-monitoramento.md`)
- [ ] **5.5.** Padronização de Deploy — CI/CD (`5.5-ci-cd.md`)
