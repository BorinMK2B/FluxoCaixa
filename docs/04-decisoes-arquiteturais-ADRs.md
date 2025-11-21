# Arquitetural Decision Records (ADRs)

Este documento registra as decisões arquiteturais importantes tomadas durante o desenvolvimento do sistema de controle de fluxo de caixa.

---

## ADR-001: Escolha de NestJS + TypeScript

**Status:** Aceito

**Data:** 2025-01-15

**Contexto:**

Precisávamos escolher um framework para desenvolver dois serviços independentes que compartilhariam o mesmo banco de dados. Os requisitos incluíam:
- Desenvolvimento rápido de APIs REST
- Suporte a validação de dados
- Injeção de dependências
- Estrutura organizada e escalável
- Suporte a TypeScript para type safety
- Boa documentação e comunidade ativa

**Decisão:**

Adotamos **NestJS** como framework principal, utilizando **TypeScript** como linguagem.

**Justificativa:**

1. **Arquitetura Modular:** NestJS segue padrões de arquitetura limpa (controllers, services, modules), facilitando organização do código
2. **TypeScript:** Type safety reduz erros em tempo de compilação e melhora a experiência de desenvolvimento
3. **Ecosystem:** Integração nativa com TypeORM, class-validator, e outras bibliotecas populares
4. **Monorepo:** Suporte nativo a monorepos facilita gerenciar múltiplos serviços
5. **Produtividade:** Decorators e convenções reduzem boilerplate
6. **Testabilidade:** Estrutura facilita criação de testes unitários e de integração
7. **Documentação:** Excelente documentação oficial e grande comunidade

**Alternativas Consideradas:**

- **Express.js:** Mais flexível, mas requer mais configuração manual e menos estrutura
- **Fastify:** Mais performático, mas ecossistema menor e menos maduro
- **Spring Boot (Java):** Mais verboso e requer mais configuração para um MVP

**Consequências:**

**Positivas:**
- Desenvolvimento rápido e produtivo
- Código bem estruturado e fácil de manter
- Type safety reduz bugs
- Fácil adicionar novos endpoints e funcionalidades

**Negativas:**
- Curva de aprendizado inicial (decorators, módulos)
- Overhead de abstrações pode ser excessivo para projetos muito simples
- Bundle size maior que frameworks mais leves

**Evolução:**

A decisão permanece válida. Se no futuro precisarmos de maior performance, podemos considerar otimizações ou migração parcial para Fastify, mas para o MVP e evolução inicial, NestJS atende perfeitamente.

---

## ADR-002: Uso de PostgreSQL e Esquema Compartilhado no MVP

**Status:** Aceito

**Data:** 2025-01-15

**Contexto:**

Precisávamos escolher um banco de dados para armazenar lançamentos e saldos diários. Os requisitos incluíam:
- Suporte a transações ACID
- Compartilhamento de dados entre dois serviços independentes
- Facilidade de setup local (Docker)
- Suporte a tipos de dados decimais para valores monetários
- Performance adequada para leitura de saldos consolidados

**Decisão:**

Adotamos **PostgreSQL** como banco de dados relacional, com **esquema compartilhado** (schema padrão `public`) no MVP.

**Justificativa:**

1. **ACID:** PostgreSQL garante transações ACID, essencial para atualização atômica de lançamentos e saldos
2. **Tipos de Dados:** Suporte nativo a `DECIMAL` para valores monetários, evitando problemas de precisão
3. **Maturidade:** Banco maduro e confiável, amplamente usado em produção
4. **Docker:** Imagem oficial bem mantida e fácil de usar
5. **TypeORM:** Integração excelente com TypeORM, facilitando migrations e queries
6. **Esquema Compartilhado:** No MVP, simplifica a arquitetura e permite que ambos os serviços acessem as mesmas tabelas

**Alternativas Consideradas:**

- **MySQL/MariaDB:** Similar ao PostgreSQL, mas menos recursos avançados
- **MongoDB:** Não atende necessidade de transações complexas e relacionamentos
- **SQLite:** Muito limitado para ambiente de produção e múltiplos serviços

**Consequências:**

**Positivas:**
- Setup simples com Docker Compose
- Transações garantem consistência de dados
- Ambos os serviços podem acessar dados sem overhead de comunicação HTTP
- Fácil evoluir para schemas separados no futuro se necessário

**Negativas:**
- Banco compartilhado pode ser gargalo em alta escala
- Acoplamento via banco de dados (mitigado pela separação de responsabilidades)
- Em produção, pode precisar de replicação/read replicas para melhorar performance do serviço de consolidado

**Evolução:**

No MVP, o esquema compartilhado é aceitável. Em evolução futura com mensageria:
- Serviço de lançamentos pode ter seu próprio banco
- Serviço de consolidado pode ter seu próprio banco ou read replica
- Comunicação via eventos assíncronos
- Ver ADR-003 para detalhes sobre mensageria

**Observação sobre TypeORM:**

Escolhemos TypeORM sobre Prisma porque:
- Integração nativa com NestJS
- Suporte a decorators (alinhado com NestJS)
- Migrations mais flexíveis
- Melhor suporte a transações complexas

---

## ADR-003: Sem Mensageria no MVP (Fila Prevista como Evolução)

**Status:** Aceito

**Data:** 2025-01-15

**Contexto:**

Precisávamos decidir como os serviços `lancamentos` e `consolidado` se comunicariam. Os requisitos incluíam:
- Serviço de lançamentos não deve depender de consolidado estar online
- MVP deve ser simples e rápido de implementar
- Deve ser fácil evoluir para arquitetura mais desacoplada no futuro
- Não há requisito de processamento assíncrono no MVP

**Decisão:**

**Não usar mensageria no MVP.** O serviço de lançamentos atualiza diretamente a tabela `saldos_diarios` dentro de uma transação. A evolução futura com mensageria está documentada, mas não implementada.

**Justificativa:**

1. **Simplicidade:** MVP foca em funcionalidades essenciais sem complexidade desnecessária
2. **Velocidade:** Implementação mais rápida sem necessidade de configurar broker de mensagens
3. **Requisitos Atendidos:** A atualização direta no banco garante que lançamentos não dependem de consolidado estar online
4. **Transacional:** Garante consistência imediata (ACID)
5. **Evolução Preparada:** Arquitetura permite evolução futura sem grandes refatorações

**Alternativas Consideradas:**

- **RabbitMQ/Kafka:** Adicionaria complexidade desnecessária no MVP
- **Chamadas HTTP síncronas:** Violaria requisito de independência
- **Event Sourcing:** Over-engineering para o escopo do MVP

**Consequências:**

**Positivas:**
- Implementação rápida e simples
- Menos pontos de falha (sem broker de mensagens)
- Consistência imediata de dados
- Menos infraestrutura para gerenciar

**Negativas:**
- Acoplamento via banco de dados (mitigado pela separação de responsabilidades)
- Escalabilidade limitada (banco pode ser gargalo)
- Sem processamento assíncrono (não é requisito do MVP)
- Dificulta evolução para microserviços totalmente independentes no futuro

**Evolução Futura:**

A arquitetura está preparada para evolução com mensageria:

1. **Serviço de Lançamentos:**
   - Publica evento `lancamento.criado` após criar lançamento
   - Não atualiza mais `saldos_diarios` diretamente

2. **Serviço de Consolidado:**
   - Consome eventos `lancamento.criado`
   - Atualiza `saldos_diarios` de forma assíncrona
   - Pode ter seu próprio banco de dados

3. **Benefícios da Evolução:**
   - Desacoplamento total entre serviços
   - Escalabilidade independente
   - Resiliência melhorada (eventos podem ser reprocessados)
   - Possibilidade de múltiplos consumidores

**Documentação da Evolução:**

Ver documento `05-evolucao-futura-mensageria.md` para detalhes técnicos da evolução.

**Quando Evoluir:**

Evoluir para mensageria quando:
- Necessidade de maior escalabilidade
- Serviços precisarem estar em infraestruturas diferentes
- Necessidade de processamento assíncrono
- Múltiplos consumidores dos eventos de lançamento

---

## Resumo das Decisões

| ADR | Decisão | Status | Impacto |
|-----|---------|--------|---------|
| ADR-001 | NestJS + TypeScript | Aceito | Alto |
| ADR-002 | PostgreSQL + Esquema Compartilhado | Aceito | Alto |
| ADR-003 | Sem Mensageria no MVP | Aceito | Médio |

Todas as decisões estão alinhadas com os objetivos do MVP: simplicidade, velocidade de implementação e preparação para evolução futura.

