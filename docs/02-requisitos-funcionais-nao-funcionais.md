# Requisitos Funcionais e Não Funcionais

## Requisitos Funcionais (RF)

### RF-001: Cadastro de Lançamentos

**Nome:** Cadastro de Lançamentos

**Descrição:** O sistema deve permitir o cadastro de lançamentos financeiros (créditos e débitos).

**Critérios de Aceite:**
- Deve aceitar: data (YYYY-MM-DD), tipo (CREDITO/DEBITO), valor (decimal > 0), descrição (opcional)
- Deve validar todos os campos obrigatórios
- Deve persistir o lançamento no banco de dados
- Deve atualizar automaticamente o saldo diário correspondente
- Deve retornar o lançamento criado com ID gerado

**Prioridade:** Alta

**Serviço:** `lancamentos`

**Endpoint:** `POST /lancamentos`

---

### RF-002: Consulta de Lançamentos por Data

**Nome:** Consulta de Lançamentos por Data

**Descrição:** O sistema deve permitir consultar todos os lançamentos de uma data específica.

**Critérios de Aceite:**
- Deve aceitar parâmetro `data` no formato YYYY-MM-DD
- Deve retornar lista ordenada por data de criação (mais recentes primeiro)
- Deve retornar array vazio se não houver lançamentos
- Deve validar formato da data

**Prioridade:** Alta

**Serviço:** `lancamentos`

**Endpoint:** `GET /lancamentos?data=YYYY-MM-DD`

---

### RF-003: Consulta de Saldo Consolidado Diário

**Nome:** Consulta de Saldo Consolidado Diário

**Descrição:** O sistema deve permitir consultar o saldo consolidado de um dia específico.

**Critérios de Aceite:**
- Deve aceitar parâmetro `data` no formato YYYY-MM-DD
- Deve retornar saldo = 0 se não existir registro para a data
- Deve retornar saldo atualizado conforme lançamentos registrados
- Deve validar formato da data

**Prioridade:** Alta

**Serviço:** `consolidado`

**Endpoint:** `GET /consolidado?data=YYYY-MM-DD`

---

### RF-004: Atualização Automática de Saldo Diário

**Nome:** Atualização Automática de Saldo Diário

**Descrição:** Ao criar um lançamento, o sistema deve atualizar automaticamente o saldo diário correspondente.

**Critérios de Aceite:**
- CREDITO deve incrementar o saldo: `saldo = saldo + valor`
- DEBITO deve decrementar o saldo: `saldo = saldo - valor`
- Se não existir registro para a data, deve criar com saldo inicial
- Operação deve ser atômica (transação)

**Prioridade:** Alta

**Serviço:** `lancamentos` (atualiza tabela compartilhada)

---

## Requisitos Não Funcionais (NFR)

### NFR-001: Independência de Serviços

**Nome:** Independência de Serviços

**Descrição:** O serviço de lançamentos não deve ficar indisponível se o serviço de consolidado cair.

**Critérios de Aceite:**
- Serviço `lancamentos` não faz chamadas HTTP para `consolidado`
- Serviço `lancamentos` atualiza diretamente a tabela `saldos_diarios`
- Serviço `lancamentos` deve funcionar mesmo se `consolidado` estiver offline
- Ambos os serviços podem compartilhar o mesmo banco de dados no MVP

**Prioridade:** Crítica

**Métrica:** Disponibilidade do serviço `lancamentos` deve ser independente de `consolidado`

---

### NFR-002: Performance - Taxa de Requisições

**Nome:** Performance - Taxa de Requisições

**Descrição:** O serviço de consolidado deve suportar ~50 requisições por segundo em picos.

**Critérios de Aceite:**
- Suportar pelo menos 50 VUs simultâneas
- Taxa de erro < 5% em picos de carga
- Tempo de resposta p95 < 500ms
- Deve ser testável com k6

**Prioridade:** Alta

**Métrica:** 
- RPS (Requests Per Second): ~50 req/s
- Taxa de erro: < 5%
- Latência p95: < 500ms

**Teste:** Script k6 em `infra/k6/load_consolidado.js`

---

### NFR-003: Disponibilidade

**Nome:** Disponibilidade

**Descrição:** Os serviços devem ter alta disponibilidade e resiliência a falhas.

**Critérios de Aceite:**
- Healthcheck disponível em `/health` para cada serviço
- Tratamento adequado de erros com mensagens claras
- Logs estruturados para debugging
- Restart automático em caso de falha (docker restart policy)

**Prioridade:** Média

**Métrica:** Uptime > 99%

---

### NFR-004: Segurança Básica

**Nome:** Segurança Básica

**Descrição:** O sistema deve implementar validações básicas de entrada e tratamento de erros.

**Critérios de Aceite:**
- Validação de dados de entrada com `class-validator`
- Sanitização de inputs
- Mensagens de erro HTTP apropriadas (400, 500, etc)
- Não expor informações sensíveis em erros

**Prioridade:** Média

**Observação:** Autenticação/autorização não é requisito do MVP, mas deve ser considerado em evolução futura.

---

### NFR-005: Observabilidade

**Nome:** Observabilidade

**Descrição:** O sistema deve fornecer logs e métricas básicas para monitoramento.

**Critérios de Aceite:**
- Logs de todas as requisições HTTP (método, URL, status, tempo de resposta)
- Logs de erros com contexto
- Healthcheck retornando status e versão
- Estrutura preparada para evolução com Prometheus/Grafana

**Prioridade:** Média

**Métricas Futuras:**
- Latência (p50, p95, p99)
- Taxa de requisições (RPS)
- Taxa de erro
- Uso de recursos (CPU, memória)

---

### NFR-006: Escalabilidade

**Nome:** Escalabilidade

**Descrição:** A arquitetura deve permitir escalabilidade horizontal.

**Critérios de Aceite:**
- Serviços stateless (podem ser replicados)
- Banco de dados compartilhado no MVP (pode evoluir para separação)
- Preparado para evolução com mensageria (desacoplamento)

**Prioridade:** Média

**Observação:** No MVP, escalabilidade é limitada pelo banco compartilhado. Evolução futura com mensageria permitirá maior escalabilidade.

---

### NFR-007: Manutenibilidade

**Nome:** Manutenibilidade

**Descrição:** O código deve seguir boas práticas e ser fácil de manter.

**Critérios de Aceite:**
- Código limpo e bem estruturado
- Separação de responsabilidades (controllers, services, entities)
- Testes unitários e de integração
- Documentação completa
- ADRs documentando decisões arquiteturais

**Prioridade:** Alta

---

## Resumo de Prioridades

| Requisito | Tipo | Prioridade | Status MVP |
|-----------|------|------------|------------|
| RF-001 | Funcional | Alta | ✅ Implementado |
| RF-002 | Funcional | Alta | ✅ Implementado |
| RF-003 | Funcional | Alta | ✅ Implementado |
| RF-004 | Funcional | Alta | ✅ Implementado |
| NFR-001 | Não Funcional | Crítica | ✅ Implementado |
| NFR-002 | Não Funcional | Alta | ✅ Testável com k6 |
| NFR-003 | Não Funcional | Média | ✅ Implementado |
| NFR-004 | Não Funcional | Média | ✅ Implementado |
| NFR-005 | Não Funcional | Média | ✅ Implementado |
| NFR-006 | Não Funcional | Média | ✅ Preparado |
| NFR-007 | Não Funcional | Alta | ✅ Implementado |

