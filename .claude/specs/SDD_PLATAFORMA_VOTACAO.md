# SDD — Plataforma de Votação (Consolidado)

> **Software Design Document** | Versão 1.0 | Status: Referência
> Documento índice que consolida os SDDs modulares.

---

## 1. Contexto

Instituições de ensino conduzem eleições do grêmio estudantil periodicamente.
Processos manuais (cedulas de papel, apuração lenta) geram filas, erros e baixa confiança.

A plataforma **Eleição MQS** digitaliza o processo mantendo sigilo do voto e
permitindo escolha intuitiva por número ou nome da chapa.

## 2. Stakeholders

| Ator | Necessidade |
|------|-------------|
| Eleitor (aluno) | Votar rápido, com confirmação e comprovante |
| Mesa eleitoral | Cadastrar chapas, abrir/fechar urna, apurar |
| Administrador | Configurar eleição, **importar eleitores (Fase 1)**, apurar |
| TI da escola | Deploy simples, dados seguros |

## 3. Arquitetura

Ver [sdd/01-arquitetura-sistema.md](./sdd/01-arquitetura-sistema.md)

## 4. Módulos

| Módulo | SDD | Fase SPEC |
|--------|-----|-----------|
| Autenticação + import eleitores | [02-autenticacao.md](./sdd/02-autenticacao.md) | 1 |
| Chapas | [03-cadastro-chapas.md](./sdd/03-cadastro-chapas.md) | 2 |
| Votação | [04-votacao.md](./sdd/04-votacao.md) | 3 |
| Design | [05-design-system-magic.md](./sdd/05-design-system-magic.md) | 1–4 |
| Backend conventions | [06-convencoes-backend.md](./sdd/06-convencoes-backend.md) | 1 |
| Frontend conventions | [07-convencoes-frontend.md](./sdd/07-convencoes-frontend.md) | 1 |

## 5. Requisitos não-funcionais

| ID | Requisito |
|----|-----------|
| RNF-01 | API responde em < 200ms p95 para operações de voto |
| RNF-02 | Suportar 500 eleitores simultâneos (MVP) |
| RNF-03 | HTTPS obrigatório em produção |
| RNF-04 | Backup diário PostgreSQL |
| RNF-05 | UI responsiva mobile-first (urna em tablet) |
| RNF-06 | WCAG 2.1 AA |

## 6. Segurança

- Sigilo: tabela `voto` sem `eleitor_id`
- Eleitor: CPF + data nascimento (whitelist importada)
- Staff: senhas bcrypt cost 12
- JWT: HS256, secret em env
- Rate limit login: 5/min por IP (Fase 2)
- CORS restrito ao domínio do frontend

## 7. Implementação

Spec executável: [SPEC_PLATAFORMA_VOTACAO.md](./SPEC_PLATAFORMA_VOTACAO.md)
Skill de implementação: [SKILL_PLATAFORMA_VOTACAO.md](./SKILL_PLATAFORMA_VOTACAO.md)
