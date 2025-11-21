# Quick Start Guide

## Início Rápido

### 1. Clone e Entre no Diretório

```bash
cd FluxoCaixa
```

### 2. Execute com Docker Compose

```bash
docker-compose up --build
```

**Tempo estimado:** 2-5 minutos na primeira execução (build das imagens)

**O que acontece:**
- Cria e inicia o container PostgreSQL
- Builda e inicia o serviço de Lançamentos (porta 3000)
- Builda e inicia o serviço de Consolidado (porta 3001)
- Configura todas as conexões automaticamente

**Dica:** Use `-d` para rodar em background:
```bash
docker-compose up --build -d
```

### 3. Aguarde os Serviços Iniciarem

Você verá logs no terminal. Aguarde até ver mensagens como:

```
fluxo_caixa_postgres | LOG:  database system is ready to accept connections
fluxo_caixa_lancamentos | [Nest] LOG [NestApplication] Nest application successfully started
fluxo_caixa_consolidado | [Nest] LOG [NestApplication] Nest application successfully started
```

**Importante:** O PostgreSQL pode levar 10-30 segundos para inicializar completamente na primeira vez.

### 4. Verifique se Está Funcionando

**Em outro terminal, execute:**

```bash
# Verificar serviço de Lançamentos
curl http://localhost:3000/health

# Verificar serviço de Consolidado
curl http://localhost:3001/health
```

**Resposta esperada:**
```json
{
  "status": "ok",
  "service": "lancamentos",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### 5. Teste Básico

```bash
# Criar um lançamento de crédito
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{"data":"2025-01-15","tipo":"CREDITO","valor":1000.50,"descricao":"Venda"}'

# Consultar lançamentos da data
curl http://localhost:3000/lancamentos?data=2025-01-15

# Consultar saldo consolidado
curl http://localhost:3001/consolidado?data=2025-01-15
```

### 6. Acesse a Documentação Swagger

Abra no navegador:

- **Serviço de Lançamentos:** http://localhost:3000/doc
- **Serviço de Consolidado:** http://localhost:3001/doc

A documentação Swagger permite testar todos os endpoints diretamente no navegador!

## Comandos Úteis

### Ver Logs

**Ver logs em tempo real de todos os serviços:**
```bash
docker-compose logs -f
```

**Ver logs de um serviço específico:**
```bash
# Serviço de Lançamentos
docker-compose logs -f lancamentos

# Serviço de Consolidado
docker-compose logs -f consolidado

# Banco de Dados PostgreSQL
docker-compose logs -f postgres
```

**Ver últimas linhas de log:**
```bash
# Últimas 100 linhas
docker-compose logs --tail=100 lancamentos

# Ver todos os logs acumulados
docker-compose logs lancamentos
```

**Exemplo de logs que você verá:**
```
[LoggingInterceptor] POST /lancamentos 201 - 45ms - Query: {} - Body: {"data":"2025-01-15","tipo":"CREDITO","valor":1000.50}
[LoggingInterceptor] GET /lancamentos?data=2025-01-15 200 - 12ms - Query: {"data":"2025-01-15"}
```

### Gerenciamento dos Serviços

**Parar os serviços:**
```bash
docker-compose down
```

**Parar e remover volumes (limpar banco de dados):**
```bash
docker-compose down -v
```

**Reiniciar os serviços:**
```bash
docker-compose restart
```

**Ver status dos containers:**
```bash
docker-compose ps
```

**Rebuild apenas um serviço:**
```bash
docker-compose up --build lancamentos
```

### Executar Testes

**Todos os testes unitários:**
```bash
npm test
```

**Testes E2E (requer serviços rodando):**
```bash
# Testes do serviço de lançamentos
npm run test:lancamentos

# Testes do serviço de consolidado
npm run test:consolidado
```

**Cobertura de testes:**
```bash
npm run test:cov
```

### Teste de Carga (k6)

**Serviço de Consolidado:**

**Opção 1: No Container (Recomendado)**
```bash
docker-compose --profile load-test run --rm k6 run load_consolidado.js
```

**Opção 2: Localmente (requer k6 instalado)**
```bash
k6 run infra/k6/load_consolidado.js
```

**Serviço de Lançamentos:**

**Opção 1: No Container (Recomendado)**
```bash
docker-compose --profile load-test run --rm \
  -e BASE_URL=http://lancamentos:3000 \
  k6 run load_lancamentos.js
```

**Opção 2: Localmente (requer k6 instalado)**
```bash
k6 run infra/k6/load_lancamentos.js
```

## Troubleshooting

### Serviços não iniciam

**Verificar portas:**
```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Linux/Mac
lsof -i :3000
lsof -i :3001
```

**Verificar logs:**
```bash
docker-compose logs lancamentos
docker-compose logs consolidado
docker-compose logs postgres
```

**Verificar status:**
```bash
docker-compose ps
```

### Erro de conexão com banco

**Aguarde a inicialização:**
- O PostgreSQL pode levar 10-30 segundos para inicializar completamente
- Verifique os logs: `docker-compose logs postgres`
- Procure por: `database system is ready to accept connections`

**Verificar se o banco está acessível:**
```bash
docker-compose exec postgres psql -U postgres -d fluxo_caixa -c "SELECT 1;"
```

**Reiniciar os serviços:**
```bash
docker-compose restart
```

### Testes falhando

**Verificar pré-requisitos:**
```bash
# Certifique-se de que os serviços estão rodando
docker-compose ps

# Verifique se o banco está acessível
curl http://localhost:3000/health
curl http://localhost:3001/health

# Reinstale as dependências se necessário
npm install
```

### Porta 5432 já em uso

Se você receber o erro `Bind for 0.0.0.0:5432 failed: port is already allocated`:

**Opção 1:** Pare o PostgreSQL local que está usando a porta 5432

**Opção 2:** Altere a porta no `docker-compose.yml`:
```yaml
postgres:
  ports:
    - "5433:5432"  # Mude de 5432 para 5433
```

### Ver logs de erros

**Logs de um serviço específico:**
```bash
docker-compose logs lancamentos | grep -i error
docker-compose logs consolidado | grep -i error
```

**Últimas 50 linhas com erros:**
```bash
docker-compose logs --tail=50 lancamentos
```

## Próximos Passos

1. **Leia o [README.md](./README.md) completo** - Documentação completa do projeto
2. **Explore a [documentação](./docs/) de arquitetura** - Entenda as decisões arquiteturais
3. **Execute os testes:** `npm test` - Valide que tudo está funcionando
4. **Teste a API** com os exemplos do README
5. **Explore o Swagger** em http://localhost:3000/doc e http://localhost:3001/doc
6. **Execute testes de carga** com k6 para validar performance

## Resumo Rápido

| Ação | Comando |
|------|---------|
| **Subir sistema** | `docker-compose up --build` |
| **Ver logs** | `docker-compose logs -f lancamentos` |
| **Health check** | `curl http://localhost:3000/health` |
| **Parar serviços** | `docker-compose down` |
| **Status containers** | `docker-compose ps` |
| **Swagger** | http://localhost:3000/doc |

---

**Dúvidas?** Consulte o [README.md](./README.md) principal para mais detalhes.

