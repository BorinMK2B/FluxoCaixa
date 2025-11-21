# Domínios e Capacidades de Negócio

## Visão Geral

Este documento mapeia os domínios de negócio e as capacidades identificadas no sistema de controle de fluxo de caixa.

## Domínios de Negócio

### 1. Fluxo de Caixa / Lançamentos

**Descrição:** Domínio responsável pelo registro e controle de todas as movimentações financeiras (débitos e créditos) do comerciante.

**Responsabilidades:**
- Registrar lançamentos financeiros (créditos e débitos)
- Validar dados de entrada (tipo, valor, data, descrição)
- Manter histórico de todas as transações
- Garantir integridade dos dados financeiros

**Entidades Principais:**
- `Lancamento`: Representa uma movimentação financeira individual
- `SaldoDiario`: Representa o saldo consolidado de um dia específico

### 2. Consolidado Diário

**Descrição:** Domínio responsável pela consulta e apresentação do saldo consolidado diário do fluxo de caixa.

**Responsabilidades:**
- Consultar saldo consolidado por data
- Fornecer informações agregadas de forma performática
- Garantir disponibilidade mesmo em picos de carga (~50 req/s)

**Entidades Principais:**
- `SaldoDiario`: Tabela compartilhada que armazena o saldo consolidado por data

## Capacidades de Negócio

### 1. Registrar Lançamento Financeiro

**Domínio:** Fluxo de Caixa / Lançamentos

**Descrição:** Capacidade de registrar uma nova movimentação financeira (crédito ou débito) no sistema.

**Regras de Negócio:**
- Todo lançamento deve ter: data, tipo (CREDITO/DEBITO), valor > 0
- Descrição é opcional
- Ao criar um lançamento, o saldo diário correspondente deve ser atualizado automaticamente
- CREDITO incrementa o saldo, DEBITO decrementa o saldo
- Operação deve ser atômica (transação)

**Serviço Responsável:** `lancamentos`

**Endpoint:** `POST /lancamentos`

### 2. Consultar Lançamentos por Dia

**Domínio:** Fluxo de Caixa / Lançamentos

**Descrição:** Capacidade de listar todos os lançamentos registrados em uma data específica.

**Regras de Negócio:**
- Deve retornar lista ordenada por data de criação (mais recentes primeiro)
- Filtro por data é obrigatório
- Retorna array vazio se não houver lançamentos na data

**Serviço Responsável:** `lancamentos`

**Endpoint:** `GET /lancamentos?data=YYYY-MM-DD`

### 3. Consultar Saldo Diário Consolidado

**Domínio:** Consolidado Diário

**Descrição:** Capacidade de obter o saldo consolidado de um dia específico.

**Regras de Negócio:**
- Retorna saldo = 0 se não existir registro para a data
- Consulta deve ser performática (suportar ~50 req/s)
- Não deve depender de chamadas HTTP para outros serviços
- Deve ser resiliente a falhas do serviço de lançamentos

**Serviço Responsável:** `consolidado`

**Endpoint:** `GET /consolidado?data=YYYY-MM-DD`

## Mapeamento Domínio x Serviço

| Domínio | Serviço | Porta |
|---------|---------|-------|
| Fluxo de Caixa / Lançamentos | `lancamentos` | 3000 |
| Consolidado Diário | `consolidado` | 3001 |

## Independência dos Serviços

**Princípio:** Os serviços são independentes e podem operar de forma isolada.

- O serviço `lancamentos` atualiza diretamente a tabela `saldos_diarios` dentro de uma transação
- O serviço `consolidado` apenas lê da tabela `saldos_diarios`
- Não há dependência HTTP entre os serviços
- Se o serviço `consolidado` cair, o serviço `lancamentos` continua funcionando normalmente
- Se o serviço `lancamentos` cair, o serviço `consolidado` ainda pode consultar saldos existentes

