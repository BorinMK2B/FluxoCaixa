# Evolução Futura: Arquitetura com Mensageria

## Visão Geral

Este documento descreve como a arquitetura do sistema de controle de fluxo de caixa evoluiria com a introdução de mensageria, desacoplando completamente os serviços e permitindo maior escalabilidade e resiliência.

## Arquitetura Atual (MVP)

```
┌──────────────────┐         ┌──────────────────┐
│  Lançamentos     │         │  Consolidado     │
│                  │         │                  │
│  - Cria          │         │  - Consulta      │
│  - Atualiza      │───────▶│  - Lê            │
│    saldo         │  Banco  │    saldo         │
└──────────────────┘         └──────────────────┘
```

**Características:**
- Comunicação síncrona via banco compartilhado
- Serviço de lançamentos atualiza `saldos_diarios` diretamente
- Ambos os serviços compartilham o mesmo banco

## Arquitetura Futura (Com Mensageria)

```
┌──────────────────┐
│  Lançamentos     │
│                  │
│  1. Cria         │
│     lançamento   │
│                  │
│  2. Publica      │
│     evento       │────────┐
└──────────────────┘        │
                            │
                            ▼
                   ┌─────────────────┐
                   │  Message Broker │
                   │  (RabbitMQ/     │
                   │   Kafka)        │
                   └────────┬────────┘
                            │
                            │ Consome evento
                            │
                            ▼
                   ┌──────────────────┐
                   │  Consolidado     │
                   │                  │
                   │  1. Recebe      │
                   │     evento      │
                   │                  │
                   │  2. Atualiza    │
                   │     saldo       │
                   └──────────────────┘
```

## Componentes da Nova Arquitetura

### 1. Message Broker

**Opções Consideradas:**

#### RabbitMQ
- **Vantagens:**
  - Simples de configurar e operar
  - Suporte a múltiplos padrões (pub/sub, queues, routing)
  - Confiável e maduro
  - Boa integração com NestJS (@nestjs/microservices)

- **Desvantagens:**
  - Performance menor que Kafka para volumes muito altos
  - Não mantém histórico de eventos (apenas filas)

**Recomendação:** RabbitMQ para início, migrar para Kafka se necessário maior volume.

#### Apache Kafka
- **Vantagens:**
  - Alta performance e throughput
  - Mantém histórico de eventos (log)
  - Escalabilidade horizontal
  - Suporte a múltiplos consumidores

- **Desvantagens:**
  - Mais complexo de operar
  - Overhead maior para volumes baixos/médios

**Recomendação:** Kafka se o volume de eventos for muito alto (>1000 eventos/segundo).

### 2. Eventos

**Evento: `lancamento.criado`**

```typescript
interface LancamentoCriadoEvent {
  id: string;
  data: string; // YYYY-MM-DD
  tipo: 'CREDITO' | 'DEBITO';
  valor: number;
  descricao?: string;
  timestamp: string; // ISO 8601
}
```

**Propriedades:**
- **Idempotência:** Eventos devem ser idempotentes (processar múltiplas vezes não altera resultado)
- **Ordem:** Eventos devem ser processados em ordem (por data do lançamento)
- **Retry:** Mecanismo de retry em caso de falha no processamento

### 3. Serviço de Lançamentos (Evoluído)

**Mudanças:**

```typescript
// Antes (MVP)
async create(dto: CreateLancamentoDto) {
  const lancamento = await this.lancamentoRepository.save(dto);
  await this.atualizarSaldoDiario(dto); // Atualização direta
  return lancamento;
}

// Depois (Com Mensageria)
async create(dto: CreateLancamentoDto) {
  const lancamento = await this.lancamentoRepository.save(dto);
  
  // Publica evento assíncrono
  await this.eventPublisher.publish('lancamento.criado', {
    id: lancamento.id,
    data: lancamento.data,
    tipo: lancamento.tipo,
    valor: lancamento.valor,
    descricao: lancamento.descricao,
    timestamp: new Date().toISOString(),
  });
  
  return lancamento;
}
```

**Benefícios:**
- Não precisa conhecer sobre `saldos_diarios`
- Desacoplamento total do serviço de consolidado
- Pode ter seu próprio banco de dados

### 4. Serviço de Consolidado (Evoluído)

**Mudanças:**

```typescript
// Consumer de eventos
@EventPattern('lancamento.criado')
async handleLancamentoCriado(event: LancamentoCriadoEvent) {
  const dataLancamento = new Date(event.data);
  dataLancamento.setHours(0, 0, 0, 0);

  let saldoDiario = await this.saldoDiarioRepository.findOne({
    where: { data: dataLancamento },
  });

  if (!saldoDiario) {
    saldoDiario = this.saldoDiarioRepository.create({
      data: dataLancamento,
      saldo: 0,
    });
  }

  // Atualiza saldo conforme tipo
  if (event.tipo === 'CREDITO') {
    saldoDiario.saldo = Number(saldoDiario.saldo) + Number(event.valor);
  } else {
    saldoDiario.saldo = Number(saldoDiario.saldo) - Number(event.valor);
  }

  await this.saldoDiarioRepository.save(saldoDiario);
}
```

**Benefícios:**
- Processamento assíncrono
- Pode ter seu próprio banco de dados
- Pode processar eventos em batch para melhor performance
- Pode ter múltiplas instâncias consumindo eventos

## Fluxo de Dados com Mensageria

### Fluxo 1: Criação de Lançamento

```
1. Cliente → POST /lancamentos
2. Serviço Lançamentos valida e salva
3. Serviço Lançamentos publica evento "lancamento.criado"
4. Retorna resposta ao cliente (sem esperar processamento)
5. Message Broker recebe evento
6. Serviço Consolidado consome evento (assíncrono)
7. Serviço Consolidado atualiza saldo diário
```

### Fluxo 2: Consulta de Saldo (Inalterado)

```
1. Cliente → GET /consolidado?data=YYYY-MM-DD
2. Serviço Consolidado consulta saldo
3. Retorna saldo (pode estar sendo atualizado assincronamente)
```

## Benefícios da Evolução

### 1. Desacoplamento Total

- Serviços não conhecem a existência um do outro
- Comunicação apenas via eventos
- Cada serviço pode evoluir independentemente

### 2. Escalabilidade

- **Lançamentos:** Pode escalar horizontalmente sem impacto
- **Consolidado:** Pode ter múltiplas instâncias processando eventos
- **Banco de Dados:** Cada serviço pode ter seu próprio banco

### 3. Resiliência

- Se consolidado cair, eventos ficam na fila
- Quando consolidado voltar, processa eventos pendentes
- Lançamentos não são afetados por falhas no consolidado

### 4. Performance

- Resposta mais rápida para criação de lançamentos (não espera atualização de saldo)
- Processamento em batch possível no consolidado
- Cache pode ser implementado no serviço de consolidado

### 5. Extensibilidade

- Novos consumidores podem ser adicionados facilmente
- Exemplos:
  - Serviço de notificações (enviar email quando saldo negativo)
  - Serviço de relatórios (gerar relatórios mensais)
  - Serviço de auditoria (log de todas as transações)

## Implementação Técnica

### Dependências Adicionais

```json
{
  "dependencies": {
    "@nestjs/microservices": "^10.0.0",
    "amqplib": "^0.10.3",
    "amqp-connection-manager": "^4.1.14"
  }
}
```

### Configuração do Message Broker

```typescript
// app.module.ts (Lançamentos)
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'MESSAGE_BROKER',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL],
          queue: 'lancamentos_queue',
        },
      },
    ]),
  ],
})
```

### Publicação de Eventos

```typescript
// lancamentos.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class LancamentosService {
  constructor(
    @Inject('MESSAGE_BROKER') private client: ClientProxy,
    // ... outros
  ) {}

  async create(dto: CreateLancamentoDto) {
    const lancamento = await this.lancamentoRepository.save(dto);
    
    this.client.emit('lancamento.criado', {
      id: lancamento.id,
      data: lancamento.data,
      tipo: lancamento.tipo,
      valor: lancamento.valor,
      descricao: lancamento.descricao,
      timestamp: new Date().toISOString(),
    });
    
    return lancamento;
  }
}
```

### Consumo de Eventos

```typescript
// consolidado.controller.ts
import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';

@Controller()
export class ConsolidadoController {
  @EventPattern('lancamento.criado')
  async handleLancamentoCriado(event: LancamentoCriadoEvent) {
    // Processar evento e atualizar saldo
  }
}
```

## Migração do MVP para Mensageria

### Passo a Passo

1. **Setup do Message Broker**
   - Adicionar RabbitMQ/Kafka ao docker-compose.yml
   - Configurar filas/tópicos necessários

2. **Atualizar Serviço de Lançamentos**
   - Adicionar dependências de mensageria
   - Remover lógica de atualização de `saldos_diarios`
   - Adicionar publicação de eventos

3. **Atualizar Serviço de Consolidado**
   - Adicionar consumer de eventos
   - Manter lógica de atualização de saldo (agora via eventos)
   - Implementar idempotência

4. **Migração de Dados**
   - Garantir que eventos antigos sejam processados
   - Validar consistência dos dados

5. **Testes**
   - Testes de integração com message broker
   - Testes de idempotência
   - Testes de retry em caso de falha

## Considerações de Produção

### Idempotência

Eventos devem ser processados de forma idempotente:

```typescript
async handleLancamentoCriado(event: LancamentoCriadoEvent) {
  // Verificar se evento já foi processado
  const processado = await this.eventLogRepository.findOne({
    where: { eventId: event.id },
  });
  
  if (processado) {
    return; // Já processado, ignorar
  }
  
  // Processar evento
  await this.atualizarSaldo(event);
  
  // Registrar como processado
  await this.eventLogRepository.save({ eventId: event.id });
}
```

### Retry e Dead Letter Queue

- Implementar retry automático em caso de falha
- Após N tentativas, enviar para Dead Letter Queue
- Monitorar DLQ para identificar problemas

### Monitoramento

- Métricas de eventos publicados/consumidos
- Latência de processamento
- Taxa de erro no processamento
- Tamanho das filas

## Conclusão

A evolução para mensageria traz benefícios significativos em termos de desacoplamento, escalabilidade e resiliência. No entanto, adiciona complexidade operacional. A decisão de evoluir deve ser baseada em necessidades reais de escala e requisitos de negócio.

**Quando Evoluir:**
- Volume de lançamentos > 1000/dia
- Necessidade de múltiplos consumidores
- Serviços precisam estar em infraestruturas diferentes
- Necessidade de processamento assíncrono

**Recomendação:** Manter MVP até que haja necessidade real de mensageria. A arquitetura atual já atende os requisitos de independência de serviços.

