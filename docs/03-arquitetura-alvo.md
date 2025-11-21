# Arquitetura Alvo - MVP

## Visão Geral

Este documento descreve a arquitetura alvo do sistema de controle de fluxo de caixa no MVP (Minimum Viable Product), focando em simplicidade, independência de serviços e preparação para evolução futura.

## Arquitetura de Alto Nível

### Componentes Principais

```
┌─────────────────────────────────────────────────────────────┐
│                    Cliente / Usuário                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│  Serviço         │         │  Serviço         │
│  Lançamentos     │         │  Consolidado     │
│  (Porta 3000)    │         │  (Porta 3001)    │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │                            │
         └────────────┬───────────────┘
                      │
                      ▼
         ┌──────────────────────┐
         │   PostgreSQL         │
         │   (Porta 5432)       │
         │                      │
         │  - lancamentos       │
         │  - saldos_diarios    │
         └──────────────────────┘
```

## Descrição Detalhada

### 1. Serviço de Lançamentos (`lancamentos`)

**Responsabilidades:**
- Receber e validar requisições de criação de lançamentos
- Persistir lançamentos na tabela `lancamentos`
- Atualizar saldo diário na tabela `saldos_diarios` dentro de uma transação
- Listar lançamentos por data

**Tecnologias:**
- NestJS + TypeScript
- TypeORM para acesso ao banco
- PostgreSQL como banco de dados

**Endpoints:**
- `POST /lancamentos` - Criar lançamento
- `GET /lancamentos?data=YYYY-MM-DD` - Listar lançamentos
- `GET /health` - Healthcheck

**Características:**
- **Independência:** Não depende de chamadas HTTP para outros serviços
- **Transacional:** Atualização de saldo ocorre na mesma transação do lançamento
- **Resiliente:** Continua funcionando mesmo se o serviço de consolidado estiver offline

### 2. Serviço de Consolidado (`consolidado`)

**Responsabilidades:**
- Consultar saldo consolidado por data
- Ler diretamente da tabela `saldos_diarios`
- Suportar alta carga (~50 req/s)

**Tecnologias:**
- NestJS + TypeScript
- TypeORM para acesso ao banco
- PostgreSQL como banco de dados

**Endpoints:**
- `GET /consolidado?data=YYYY-MM-DD` - Consultar saldo consolidado
- `GET /health` - Healthcheck

**Características:**
- **Leitura apenas:** Apenas consulta dados, não modifica
- **Performance:** Otimizado para leitura rápida
- **Isolado:** Não depende do serviço de lançamentos estar online

### 3. Banco de Dados PostgreSQL

**Estrutura:**

**Tabela `lancamentos`:**
- `id` (UUID, PK)
- `data` (DATE)
- `tipo` (ENUM: 'CREDITO' | 'DEBITO')
- `valor` (DECIMAL(10,2))
- `descricao` (VARCHAR(255), nullable)
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

**Tabela `saldos_diarios`:**
- `data` (DATE, PK)
- `saldo` (DECIMAL(10,2))
- `createdAt` (TIMESTAMP)
- `updatedAt` (TIMESTAMP)

**Características:**
- Banco compartilhado entre os dois serviços no MVP
- Schema padrão (public)
- TypeORM com `synchronize: true` em desenvolvimento (migrations em produção)

## Separação de Responsabilidades

### Princípio de Responsabilidade Única

Cada serviço tem uma responsabilidade bem definida:

1. **Serviço de Lançamentos:** Responsável por **escrever** dados (CUD - Create, Update, Delete)
2. **Serviço de Consolidado:** Responsável por **ler** dados agregados (R - Read)

### Desacoplamento

- **Sem dependência HTTP:** Os serviços não se comunicam via HTTP
- **Banco compartilhado:** Compartilham o mesmo banco, mas com responsabilidades distintas
- **Isolamento de falhas:** Falha em um serviço não afeta o outro

## Como o Requisito de Independência é Atendido

### Requisito: "Serviço de lançamentos não deve ficar indisponível se o sistema de consolidado cair"

**Solução Implementada:**

1. **Sem chamadas HTTP:** O serviço `lancamentos` não faz requisições HTTP para `consolidado`
2. **Atualização direta:** O serviço `lancamentos` atualiza diretamente a tabela `saldos_diarios` dentro de uma transação
3. **Banco compartilhado:** Ambos os serviços acessam o mesmo banco, mas de forma independente
4. **Containers isolados:** Cada serviço roda em seu próprio container Docker

**Cenário de Teste:**
- Parar o serviço `consolidado`: `docker stop fluxo_caixa_consolidado`
- Criar um lançamento via `POST /lancamentos` → ✅ Funciona normalmente
- O saldo é atualizado na tabela `saldos_diarios`
- Quando `consolidado` voltar, ele lerá o saldo atualizado

## Diagrama C4 - Nível 1 (Contexto)

```
┌─────────────────────────────────────────────────────────────┐
│                    Sistema de Fluxo de Caixa                │
│                                                             │
│  ┌──────────────────┐         ┌──────────────────┐        │
│  │  Lançamentos     │         │  Consolidado      │        │
│  │  (Escrita)       │         │  (Leitura)        │        │
│  └────────┬─────────┘         └────────┬─────────┘        │
│           │                            │                   │
│           └────────────┬───────────────┘                   │
│                        │                                   │
│                        ▼                                   │
│              ┌──────────────────┐                         │
│              │   PostgreSQL      │                         │
│              └──────────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

## Diagrama C4 - Nível 2 (Container)

```
┌─────────────────────────────────────────────────────────────┐
│                    Cliente HTTP                              │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│  NestJS App      │         │  NestJS App      │
│  Lançamentos     │         │  Consolidado     │
│                  │         │                  │
│  - Controller    │         │  - Controller    │
│  - Service       │         │  - Service       │
│  - Entity        │         │  - Entity        │
│  - DTO           │         │  - DTO           │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │ TypeORM                    │ TypeORM
         │                            │
         └────────────┬───────────────┘
                      │
                      ▼
         ┌──────────────────────┐
         │   PostgreSQL         │
         │                      │
         │  Tables:             │
         │  - lancamentos       │
         │  - saldos_diarios    │
         └──────────────────────┘
```

## Fluxo de Dados

### Fluxo 1: Criação de Lançamento

```
1. Cliente → POST /lancamentos
2. Controller valida DTO
3. Service cria transação
4. Service salva Lancamento
5. Service atualiza/cria SaldoDiario
6. Service commita transação
7. Retorna Lancamento criado
```

### Fluxo 2: Consulta de Saldo Consolidado

```
1. Cliente → GET /consolidado?data=YYYY-MM-DD
2. Controller valida parâmetro
3. Service consulta SaldoDiario por data
4. Se não existe, retorna saldo = 0
5. Se existe, retorna saldo atualizado
```

## Infraestrutura

### Docker Compose

- **PostgreSQL:** Container único compartilhado
- **Lançamentos:** Container independente (porta 3000)
- **Consolidado:** Container independente (porta 3001)
- **Rede:** Bridge network para comunicação entre containers

### Variáveis de Ambiente

**Lançamentos:**
- `PORT=3000`
- `DB_HOST=postgres`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=fluxo_caixa`

**Consolidado:**
- `PORT=3001`
- `DB_HOST=postgres`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=fluxo_caixa`

## Limitações do MVP

1. **Sem mensageria:** Comunicação síncrona via banco compartilhado
2. **Banco compartilhado:** Pode ser gargalo em alta escala
3. **Sem cache:** Cada consulta vai ao banco
4. **Sem autenticação:** Endpoints públicos (não é requisito do MVP)

## Evolução Futura

Ver documento `05-evolucao-futura-mensageria.md` para detalhes sobre como a arquitetura evoluirá com mensageria.

