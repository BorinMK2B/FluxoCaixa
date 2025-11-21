# Sistema de Controle de Fluxo de Caixa

## Descrição

Sistema de controle de fluxo de caixa diário desenvolvido como desafio técnico de arquitetura. O sistema permite que um comerciante cadastre lançamentos financeiros (débitos e créditos) e consulte o saldo consolidado diário.

## Arquitetura

O sistema é composto por dois serviços independentes desenvolvidos em NestJS:

1. **Serviço de Lançamentos** (Porta 3000)
   - Cadastro de lançamentos financeiros
   - Consulta de lançamentos por data
   - Atualização de lançamentos existentes
   - Exclusão lógica (soft delete) de lançamentos
   - Atualização automática do saldo diário
   - **Swagger:** http://localhost:3000/doc

2. **Serviço de Consolidado** (Porta 3001)
   - Consulta de saldo consolidado por data
   - Leitura otimizada para alta carga (~50 req/s)
   - **Swagger:** http://localhost:3001/doc

**Características Principais:**
- Serviços independentes (lançamentos não depende de consolidado estar online)
- Banco de dados compartilhado (PostgreSQL) no MVP
- Arquitetura preparada para evolução com mensageria
- Testes unitários e de integração
- Documentação completa de arquitetura
- **Documentação Swagger interativa** em cada serviço (`/doc`)

Para mais detalhes sobre a arquitetura, consulte a [documentação completa](./docs/).

## Documentação

A documentação completa está disponível na pasta [`docs/`](./docs/):

- [`01-dominios-e-capacidades.md`](./docs/01-dominios-e-capacidades.md) - Mapeamento de domínios e capacidades de negócio
- [`02-requisitos-funcionais-nao-funcionais.md`](./docs/02-requisitos-funcionais-nao-funcionais.md) - Requisitos funcionais e não funcionais
- [`03-arquitetura-alvo.md`](./docs/03-arquitetura-alvo.md) - Arquitetura alvo detalhada do MVP
- [`04-decisoes-arquiteturais-ADRs.md`](./docs/04-decisoes-arquiteturais-ADRs.md) - Arquitetural Decision Records
- [`05-evolucao-futura-mensageria.md`](./docs/05-evolucao-futura-mensageria.md) - Evolução futura com mensageria
- [`06-observabilidade-e-seguranca.md`](./docs/06-observabilidade-e-seguranca.md) - Observabilidade e segurança
- [`07-estimativa-custos-infraestrutura.md`](./docs/07-estimativa-custos-infraestrutura.md) - **Estimativa de custos de infraestrutura (AWS, Azure, GCP)**

## Início Rápido

### Passo a Passo Completo

#### 1. Pré-requisitos

**Obrigatório:**
- Docker instalado ([Download](https://www.docker.com/get-started))
- Docker Compose instalado (geralmente vem com Docker Desktop)

**Verificar instalação:**
```bash
docker --version
docker-compose --version
```

#### 2. Clone e Entre no Diretório

```bash
git clone <repository-url>
cd FluxoCaixa
```

#### 3. Suba o Sistema com Docker Compose

```bash
docker-compose up --build
```

**Tempo estimado:** 2-5 minutos na primeira execução (build das imagens)

**Dica:** Use `-d` para rodar em background:
```bash
docker-compose up --build -d
```

#### 4. Aguarde os Serviços Iniciarem

Você verá logs no terminal. Aguarde até ver mensagens como:
```
fluxo_caixa_lancamentos | [Nest] LOG [NestFactory] Starting Nest application...
fluxo_caixa_consolidado | [Nest] LOG [NestFactory] Starting Nest application...
```

**Importante:** O PostgreSQL pode levar alguns segundos para inicializar completamente.

#### 5. Verifique se Está Funcionando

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

#### 6. Teste Rápido

```bash
# Criar um lançamento de crédito
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{"data":"2025-01-15","tipo":"CREDITO","valor":1000.50,"descricao":"Teste"}'

# Consultar lançamentos da data
curl http://localhost:3000/lancamentos?data=2025-01-15

# Consultar saldo consolidado
curl http://localhost:3001/consolidado?data=2025-01-15
```

**Pronto! O sistema está funcionando.**

#### 7. Acesse a Documentação Swagger

- **Serviço de Lançamentos:** http://localhost:3000/doc
- **Serviço de Consolidado:** http://localhost:3001/doc

A documentação Swagger permite testar todos os endpoints diretamente no navegador!

---

## Como Executar o Sistema

### Pré-requisitos Detalhados

#### Para Docker Compose (Recomendado - Mais Fácil)

**Obrigatório:**
- **Docker** instalado ([Download](https://www.docker.com/get-started))
- **Docker Compose** instalado (geralmente vem com Docker Desktop)

**Verificar instalação:**
```bash
docker --version        # Deve mostrar: Docker version 20.x.x ou superior
docker-compose --version # Deve mostrar: docker-compose version 1.x.x ou superior
```

**Requisitos de sistema:**
- **4GB RAM** mínimo (recomendado 8GB)
- **2GB espaço em disco** livre
- Portas **3000, 3001 e 5432** disponíveis

#### Para Desenvolvimento Local (Sem Docker)

**Obrigatório:**
- **Node.js 18+** instalado ([Download](https://nodejs.org/))
- **PostgreSQL 15+** instalado e rodando ([Download](https://www.postgresql.org/download/))
- **npm** ou **yarn** instalado

**Verificar instalação:**
```bash
node --version    # Deve mostrar: v18.x.x ou superior
npm --version     # Deve mostrar: 9.x.x ou superior
psql --version    # Deve mostrar: psql (PostgreSQL) 15.x ou superior
```

### Método 1: Docker Compose (Recomendado - Mais Fácil)

Este método é o mais simples e não requer configuração manual do banco de dados.

#### Passo 1: Clone o Repositório

```bash
git clone <repository-url>
cd FluxoCaixa
```

#### Passo 2: Execute o Docker Compose

```bash
docker-compose up --build
```

**O que acontece automaticamente:**
- Cria e inicia o container PostgreSQL
- Cria o banco de dados `fluxo_caixa`
- Executa migrations/scripts de inicialização
- Builda e inicia o serviço de Lançamentos (porta 3000)
- Builda e inicia o serviço de Consolidado (porta 3001)
- Configura todas as conexões e variáveis de ambiente

**Tempo estimado:** 
- Primeira execução: **2-5 minutos** (build das imagens)
- Execuções subsequentes: **30-60 segundos**

**Dica:** Use `-d` para rodar em background:
```bash
docker-compose up --build -d
```

#### Passo 3: Aguarde os Serviços Iniciarem

Você verá logs no terminal. Aguarde até ver mensagens como:

```
fluxo_caixa_postgres | LOG:  database system is ready to accept connections
fluxo_caixa_lancamentos | [Nest] LOG [NestFactory] Starting Nest application...
fluxo_caixa_lancamentos | [Nest] LOG [InstanceLoader] AppModule dependencies initialized
fluxo_caixa_lancamentos | [Nest] LOG [NestApplication] Nest application successfully started
fluxo_caixa_consolidado | [Nest] LOG [NestFactory] Starting Nest application...
fluxo_caixa_consolidado | [Nest] LOG [NestApplication] Nest application successfully started
```

**Aguarde:** O PostgreSQL pode levar **10-30 segundos** para inicializar completamente na primeira vez.

**Sinal de sucesso:** Quando você ver `Nest application successfully started` para ambos os serviços.

#### Passo 4: Verifique se Está Funcionando

**Em outro terminal, execute:**

```bash
# Verificar serviço de Lançamentos
curl http://localhost:3000/health

# Verificar serviço de Consolidado
curl http://localhost:3001/health
```

**Resposta esperada (sucesso):**
```json
{
  "status": "ok",
  "service": "lancamentos",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

**Se receber erro de conexão:** Aguarde mais alguns segundos e tente novamente.

#### Passo 5: Teste Rápido da Funcionalidade

```bash
# 1. Criar um lançamento de crédito
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{"data":"2025-01-15","tipo":"CREDITO","valor":1000.50,"descricao":"Venda de produtos"}'

# 2. Criar um lançamento de débito
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{"data":"2025-01-15","tipo":"DEBITO","valor":250.00,"descricao":"Pagamento de fornecedor"}'

# 3. Consultar lançamentos da data
curl http://localhost:3000/lancamentos?data=2025-01-15

# 4. Consultar saldo consolidado
curl http://localhost:3001/consolidado?data=2025-01-15
```

**Pronto! O sistema está funcionando corretamente.**

#### Passo 6: Acesse a Documentação Swagger

Abra no navegador:

- **Serviço de Lançamentos:** http://localhost:3000/doc
- **Serviço de Consolidado:** http://localhost:3001/doc

A documentação Swagger permite:
- Ver todos os endpoints disponíveis
- Testar os endpoints diretamente no navegador
- Ver exemplos de requisições e respostas
- Entender os esquemas de dados (DTOs)

#### Comandos Úteis do Docker Compose

**Gerenciamento básico:**
```bash
# Parar os serviços
docker-compose down

# Parar e remover volumes (limpar banco de dados)
docker-compose down -v

# Reiniciar os serviços
docker-compose restart

# Ver status dos containers
docker-compose ps
```

**Logs:**
```bash
# Ver logs em tempo real (todos os serviços)
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f lancamentos
docker-compose logs -f consolidado
docker-compose logs -f postgres

# Ver últimas 100 linhas de log
docker-compose logs --tail=100 lancamentos
```

**Rebuild e atualização:**
```bash
# Rebuild apenas um serviço
docker-compose up --build lancamentos

# Rebuild sem cache (força rebuild completo)
docker-compose build --no-cache
docker-compose up
```

**Acesso ao banco de dados:**
```bash
# Conectar ao PostgreSQL via psql
docker-compose exec postgres psql -U postgres -d fluxo_caixa

# Executar comando SQL direto
docker-compose exec postgres psql -U postgres -d fluxo_caixa -c "SELECT * FROM lancamentos LIMIT 5;"
```

**Limpeza:**
```bash
# Parar e remover tudo (containers, volumes, networks)
docker-compose down -v --remove-orphans

# Remover imagens não utilizadas
docker image prune -a
```

#### Problema: Porta 5432 já em uso

Se você receber o erro `Bind for 0.0.0.0:5432 failed: port is already allocated`:

**Opção 1:** Pare o PostgreSQL local que está usando a porta 5432

**Opção 2:** Altere a porta no `docker-compose.yml`:
```yaml
postgres:
  ports:
    - "5433:5432"  # Mude de 5432 para 5433
```

E ajuste as variáveis de ambiente dos serviços:
```yaml
lancamentos:
  environment:
    DB_PORT: 5433  # Se mudou a porta do host
```

**Opção 3:** Use o PostgreSQL local (veja Método 2 abaixo)

---

### Método 2: Desenvolvimento Local (Sem Docker)

Use este método se preferir rodar os serviços diretamente no seu ambiente.

#### Passo 1: Clone o Repositório

```bash
git clone <repository-url>
cd FluxoCaixa
```

#### Passo 2: Instale as Dependências

```bash
npm install
```

**Tempo estimado:** 1-3 minutos

#### Passo 3: Configure o PostgreSQL

**3.1. Certifique-se de que o PostgreSQL está rodando:**

**Windows (PowerShell):**
```bash
Get-Service postgresql*
# Se não estiver rodando, inicie:
Start-Service postgresql-x64-15  # Ajuste o nome do serviço conforme sua instalação
```

**Linux:**
```bash
sudo systemctl status postgresql
# Se não estiver rodando, inicie:
sudo systemctl start postgresql
```

**Mac:**
```bash
brew services list | grep postgresql
# Se não estiver rodando, inicie:
brew services start postgresql@15
```

**3.2. Crie o banco de dados:**

```bash
# Conecte ao PostgreSQL
psql -U postgres

# Crie o banco de dados
CREATE DATABASE fluxo_caixa;

# Verifique se foi criado
\l

# Saia do psql
\q
```

**3.3. Configure as variáveis de ambiente:**

Crie um arquivo `.env` na raiz do projeto:

```env
# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=sua_senha_aqui
DB_NAME=fluxo_caixa

# Ambiente
NODE_ENV=development
```

**IMPORTANTE:** Substitua `sua_senha_aqui` pela senha real do seu PostgreSQL.

**Nota:** Se não criar o `.env`, os valores padrão serão usados:
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=postgres`
- `DB_NAME=fluxo_caixa`

#### Passo 4: Execute os Serviços

**IMPORTANTE:** Você precisa abrir **2 terminais** separados!

**Terminal 1 - Serviço de Lançamentos:**
```bash
cd FluxoCaixa
npm run start:dev lancamentos
```

**Terminal 2 - Serviço de Consolidado:**
```bash
cd FluxoCaixa
npm run start:dev consolidado
```

**Sinal de sucesso:** Você verá mensagens como:
```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [InstanceLoader] AppModule dependencies initialized
[Nest] LOG [NestApplication] Nest application successfully started
```

#### Passo 5: Verifique se Está Funcionando

**Em um terceiro terminal, execute:**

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

**Pronto! O sistema está funcionando.**

---

### Variáveis de Ambiente

As seguintes variáveis podem ser configuradas (valores padrão entre parênteses):

```env
# Banco de Dados
DB_HOST=localhost          # (localhost)
DB_PORT=5432              # (5432)
DB_USERNAME=postgres      # (postgres)
DB_PASSWORD=postgres     # (postgres)
DB_NAME=fluxo_caixa       # (fluxo_caixa)

# Ambiente
NODE_ENV=development      # (development)
```

**Nota:** No Docker Compose, essas variáveis são configuradas automaticamente. Você só precisa criar o `.env` se estiver rodando localmente sem Docker.

## Testes

### Pré-requisitos para Testes

**IMPORTANTE:** Antes de executar os testes, certifique-se de que:

1. O sistema está rodando (`docker-compose up`)
2. O PostgreSQL está acessível
3. As dependências estão instaladas (`npm install`)

### Tipos de Testes Disponíveis

O projeto possui três tipos de testes:

1. **Testes Unitários** - Testam componentes isolados
2. **Testes E2E (End-to-End)** - Testam os endpoints completos
3. **Testes de Carga** - Validam performance (~50 req/s)

---

### 1. Executar Todos os Testes Unitários

```bash
npm test
```

Este comando executa todos os testes unitários de ambos os serviços.

---

### 2. Testes Unitários por Serviço

**Serviço de Lançamentos:**
```bash
npm test -- apps/lancamentos
```

**Serviço de Consolidado:**
```bash
npm test -- apps/consolidado
```

**Executar testes em modo watch (re-executa ao salvar arquivos):**
```bash
npm run test:watch
```

---

### 3. Testes de Integração (E2E)

**IMPORTANTE:** Os testes E2E requerem que os serviços estejam rodando!

**Serviço de Lançamentos:**
```bash
npm run test:lancamentos
```

**Serviço de Consolidado:**
```bash
npm run test:consolidado
```

**O que os testes E2E fazem:**
- Testam os endpoints HTTP completos
- Validam criação, leitura, atualização e exclusão
- Verificam validações de entrada
- Testam tratamento de erros

**Exemplo de saída esperada:**
```
PASS  apps/lancamentos/test/lancamentos.e2e-spec.ts
  LancamentosController (e2e)
    ✓ /lancamentos (POST) - deve criar um lançamento (123ms)
    ✓ /lancamentos (GET) - deve retornar lançamentos de uma data (45ms)
    ✓ /lancamentos/:id (PATCH) - deve atualizar um lançamento (67ms)
    ✓ /lancamentos/:id (DELETE) - deve excluir um lançamento (34ms)
```

---

### 4. Cobertura de Testes

Para ver a cobertura de código dos testes:

```bash
npm run test:cov
```

Isso gera um relatório mostrando:
- Porcentagem de código coberto
- Linhas não testadas
- Arquivos com baixa cobertura

O relatório será salvo em `./coverage/index.html` (abra no navegador).

---

### 5. Executar Testes em Modo Debug

Para debugar testes que estão falhando:

```bash
npm run test:debug
```

Isso permite usar breakpoints e inspecionar o código durante a execução dos testes.

---

### Resumo dos Comandos de Teste

| Comando | Descrição |
|---------|-----------|
| `npm test` | Executa todos os testes unitários |
| `npm run test:watch` | Executa testes em modo watch |
| `npm run test:lancamentos` | Testes E2E do serviço de lançamentos |
| `npm run test:consolidado` | Testes E2E do serviço de consolidado |
| `npm run test:cov` | Gera relatório de cobertura |
| `npm run test:debug` | Executa testes em modo debug |

---

### Checklist Antes de Executar Testes

Antes de rodar os testes, verifique:

- [ ] Docker está rodando
- [ ] Serviços estão iniciados (`docker-compose ps`)
- [ ] PostgreSQL está acessível
- [ ] Dependências instaladas (`npm install`)
- [ ] Portas 3000 e 3001 estão livres

---

### Problemas Comuns nos Testes

**Erro: "Cannot connect to database"**
```bash
# Verifique se o PostgreSQL está rodando
docker-compose ps

# Reinicie os serviços
docker-compose restart
```

**Erro: "Port already in use"**
```bash
# Verifique o que está usando a porta
# Windows
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :3000

# Pare o processo ou altere a porta no docker-compose.yml
```

**Testes E2E falhando**
```bash
# Certifique-se de que os serviços estão rodando
docker-compose ps

# Verifique os logs
docker-compose logs lancamentos
docker-compose logs consolidado
```

## Teste de Carga com k6

### Pré-requisitos

**IMPORTANTE:** Antes de executar testes de carga:

1. O sistema deve estar rodando (`docker-compose up`)
2. Os serviços devem estar saudáveis (verifique `/health`)
3. Para testes no container: Docker e Docker Compose instalados
4. Para testes locais: k6 instalado ([Download](https://k6.io/docs/getting-started/installation/))

---

### Sobre os Testes de Carga

Os testes de carga validam o requisito não-funcional **NFR-002**: suportar **50 requisições por segundo** com menos de **5% de taxa de erro**.

**Configuração padrão:**
- **50 VUs** (Virtual Users) = 50 requisições por segundo
- **Duração:** 30 segundos em pico (50s total com ramp up/down)
- **Threshold:** Taxa de erro < 5%
- **Latência:** 95% das requisições < 500ms

---

### 1. Teste do Serviço de Consolidado

Testa o endpoint `GET /consolidado` com 50 requisições por segundo.

#### Método 1: Executar k6 no Container Docker (Recomendado)

**Vantagens:**
- Não requer instalação do k6
- Usa a rede interna do Docker (mais rápido)
- Configuração automática

```bash
# Certifique-se de que os serviços estão rodando
docker-compose ps

# Execute o teste de carga no container k6
docker-compose --profile load-test run --rm k6 run load_consolidado.js
```

**O que acontece:**
- Cria um container temporário com k6
- Conecta na mesma rede dos serviços (fluxo_caixa_network)
- Executa o teste contra o serviço consolidado
- Remove o container automaticamente após terminar (`--rm`)

**Personalizar teste:**
```bash
# Usar data diferente
docker-compose --profile load-test run --rm \
  -e DATA_TESTE=2025-11-20 \
  k6 run load_consolidado.js

# Usar URL diferente (se necessário)
docker-compose --profile load-test run --rm \
  -e BASE_URL=http://consolidado:3001 \
  -e DATA_TESTE=2025-11-19 \
  k6 run load_consolidado.js
```

#### Método 2: Executar k6 Localmente

**Vantagens:**
- Mais controle sobre a execução
- Pode usar ferramentas de debug locais

**Pré-requisitos:**

Instale o k6: https://k6.io/docs/getting-started/installation/

**Windows:**
```bash
choco install k6
```

**Mac:**
```bash
brew install k6
```

**Linux:**
```bash
# Veja instruções em: https://k6.io/docs/getting-started/installation/
```

**Como executar:**
```bash
# Certifique-se de que os serviços estão rodando
docker-compose ps

# Execute o teste localmente (faz requisições para localhost:3001)
k6 run infra/k6/load_consolidado.js
```

**Personalizar teste:**
```bash
# Usar data diferente
DATA_TESTE=2025-11-20 k6 run infra/k6/load_consolidado.js

# Usar URL diferente
BASE_URL=http://localhost:3001 DATA_TESTE=2025-11-19 k6 run infra/k6/load_consolidado.js
```


---

## Exemplos de Uso

### Criar um Lançamento de Crédito

```bash
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{
    "data": "2025-01-15",
    "tipo": "CREDITO",
    "valor": 1000.50,
    "descricao": "Venda de produtos"
  }'
```

**Resposta:**
```json
{
  "id": "uuid-gerado",
  "data": "2025-01-15",
  "tipo": "CREDITO",
  "valor": "1000.50",
  "descricao": "Venda de produtos",
  "createdAt": "2025-01-15T10:30:00.000Z",
  "updatedAt": "2025-01-15T10:30:00.000Z"
}
```

### Criar um Lançamento de Débito

```bash
curl -X POST http://localhost:3000/lancamentos \
  -H "Content-Type: application/json" \
  -d '{
    "data": "2025-01-15",
    "tipo": "DEBITO",
    "valor": 250.00,
    "descricao": "Pagamento de fornecedor"
  }'
```

### Listar Lançamentos de uma Data

```bash
curl http://localhost:3000/lancamentos?data=2025-01-15
```

### Atualizar um Lançamento

```bash
curl -X PATCH http://localhost:3000/lancamentos/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "valor": 1500.00,
    "descricao": "Valor atualizado"
  }'
```

**Nota:** Você pode atualizar apenas os campos desejados. Campos não informados permanecerão inalterados.

### Excluir um Lançamento (Soft Delete)

```bash
curl -X DELETE http://localhost:3000/lancamentos/{id}
```

**Nota:** O lançamento será marcado como deletado (soft delete) e o saldo diário será revertido automaticamente. O lançamento não aparecerá mais nas consultas, mas permanecerá no banco de dados.

**Resposta:**
```json
[
  {
    "id": "uuid-1",
    "data": "2025-01-15",
    "tipo": "CREDITO",
    "valor": "1000.50",
    "descricao": "Venda de produtos",
    "createdAt": "2025-01-15T10:30:00.000Z",
    "updatedAt": "2025-01-15T10:30:00.000Z"
  },
  {
    "id": "uuid-2",
    "data": "2025-01-15",
    "tipo": "DEBITO",
    "valor": "250.00",
    "descricao": "Pagamento de fornecedor",
    "createdAt": "2025-01-15T11:00:00.000Z",
    "updatedAt": "2025-01-15T11:00:00.000Z"
  }
]
```

### Consultar Saldo Consolidado

```bash
curl http://localhost:3001/consolidado?data=2025-01-15
```

**Resposta:**
```json
{
  "data": "2025-01-15",
  "saldo": 750.50
}
```

### Health Check

```bash
# Serviço de Lançamentos
curl http://localhost:3000/health

# Serviço de Consolidado
curl http://localhost:3001/health
```

**Resposta:**
```json
{
  "status": "ok",
  "service": "lancamentos",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

### Visualizar Logs

O sistema registra logs de todas as requisições HTTP através do `LoggingInterceptor`. Os logs incluem método HTTP, URL, status code, tempo de resposta, query parameters e body da requisição.

#### Passo a Passo para Ver os Logs

**1. Ver logs em tempo real de todos os serviços:**

```bash
docker-compose logs -f
```

Este comando mostra os logs de todos os serviços (lancamentos, consolidado e postgres) em tempo real. Pressione `Ctrl+C` para parar.

**2. Ver logs de um serviço específico:**

```bash
# Serviço de Lançamentos
docker-compose logs -f lancamentos

# Serviço de Consolidado
docker-compose logs -f consolidado

# Banco de Dados PostgreSQL
docker-compose logs -f postgres
```

**3. Ver últimas linhas de log (sem seguir em tempo real):**

```bash
# Últimas 100 linhas do serviço de lançamentos
docker-compose logs --tail=100 lancamentos

# Últimas 50 linhas de todos os serviços
docker-compose logs --tail=50

# Ver todos os logs acumulados de um serviço
docker-compose logs consolidado
```

**4. Monitorar múltiplos serviços simultaneamente:**

Abra terminais separados para acompanhar diferentes serviços:

**Terminal 1 - Logs do serviço de lançamentos:**
```bash
docker-compose logs -f lancamentos
```

**Terminal 2 - Logs do serviço de consolidado:**
```bash
docker-compose logs -f consolidado
```

**Terminal 3 - Logs do PostgreSQL:**
```bash
docker-compose logs -f postgres
```

#### Exemplo de Logs que Você Verá

**Logs de requisições bem-sucedidas:**
```
[LoggingInterceptor] POST /lancamentos 201 - 45ms - Query: {} - Body: {"data":"2025-01-15","tipo":"CREDITO","valor":1000.50}
[LoggingInterceptor] GET /lancamentos?data=2025-01-15 200 - 12ms - Query: {"data":"2025-01-15"}
[LoggingInterceptor] GET /consolidado?data=2025-01-15 200 - 8ms - Query: {"data":"2025-01-15"}
```

**Logs de erros:**
```
[HttpExceptionFilter] POST /lancamentos - 400 - Error: Validation failed
[HttpExceptionFilter] GET /lancamentos?data=invalid - 400 - Error: Invalid date format
```

**Logs de inicialização:**
```
fluxo_caixa_lancamentos | [Nest] LOG [NestFactory] Starting Nest application...
fluxo_caixa_lancamentos | [Nest] LOG [InstanceLoader] AppModule dependencies initialized
fluxo_caixa_lancamentos | [Nest] LOG [NestApplication] Nest application successfully started
```

#### Informações Registradas nos Logs

Cada requisição HTTP registra:
- **Método HTTP** (GET, POST, PATCH, DELETE)
- **URL completa** com path e query parameters
- **Status code** (200, 201, 400, 500, etc.)
- **Tempo de resposta** em milissegundos
- **Query parameters** (quando presentes)
- **Body da requisição** (para POST/PATCH)

#### Testar e Observar Logs

Para ver os logs em ação:

1. **Em um terminal, inicie os logs:**
   ```bash
   docker-compose logs -f lancamentos
   ```

2. **Em outro terminal, faça uma requisição:**
   ```bash
   curl -X POST http://localhost:3000/lancamentos \
     -H "Content-Type: application/json" \
     -d '{"data":"2025-01-15","tipo":"CREDITO","valor":1000.50,"descricao":"Teste"}'
   ```

3. **No terminal com logs, você verá:**
   ```
   [LoggingInterceptor] POST /lancamentos 201 - 45ms - Query: {} - Body: {"data":"2025-01-15","tipo":"CREDITO","valor":1000.50,"descricao":"Teste"}
   ```

#### Verificar Status dos Containers

```bash
# Ver status de todos os containers
docker-compose ps

# Ver uso de recursos em tempo real
docker stats
```

**Nota:** No MVP, os logs são básicos e aparecem no console. Para produção, recomenda-se implementar logs estruturados (JSON) e ferramentas como Prometheus/Grafana para métricas avançadas. Veja mais detalhes em `docs/06-observabilidade-e-seguranca.md`.

---

## Documentação Swagger

O projeto inclui documentação interativa da API usando Swagger/OpenAPI.

### Acessar a Documentação

Após iniciar os serviços, acesse:

- **Serviço de Lançamentos:** http://localhost:3000/doc
- **Serviço de Consolidado:** http://localhost:3001/doc

### Recursos Disponíveis

A documentação Swagger permite:

- Visualizar todos os endpoints disponíveis
- Ver exemplos de requisições e respostas
- Testar os endpoints diretamente no navegador
- Ver esquemas de dados (DTOs)
- Entender códigos de resposta HTTP

### Exemplo de Uso no Swagger

1. Acesse http://localhost:3000/doc
2. Expanda o endpoint `POST /lancamentos`
3. Clique em "Try it out"
4. Preencha os dados do exemplo
5. Clique em "Execute"
6. Veja a resposta da API

**Nota:** A documentação Swagger está disponível apenas em ambiente de desenvolvimento/produção quando os serviços estão rodando.

## Como o Sistema Atende os Requisitos

### Requisitos Funcionais

**RF-001:** Cadastro de lançamentos (créditos e débitos)  
**RF-002:** Consulta de lançamentos por data  
**RF-003:** Consulta de saldo consolidado diário  
**RF-004:** Atualização automática de saldo ao criar lançamento  

### Requisitos Não Funcionais

**NFR-001:** Independência de serviços
   - Serviço de lançamentos não faz chamadas HTTP para consolidado
   - Atualiza diretamente a tabela `saldos_diarios` em transação
   - Continua funcionando mesmo se consolidado estiver offline

**NFR-002:** Performance (~50 req/s)
   - Script k6 configurado para testar 50 VUs
   - Threshold de erro < 5%
   - Otimizado para leitura rápida no serviço de consolidado

**NFR-003:** Disponibilidade
   - Healthcheck em `/health` para cada serviço
   - Tratamento de erros com mensagens claras
   - Logs estruturados

**NFR-004:** Segurança Básica
   - Validação de entrada com `class-validator`
   - Tratamento adequado de erros HTTP
   - Não expõe informações sensíveis

## Estrutura do Projeto

```
FluxoCaixa/
├── apps/
│   ├── lancamentos/          # Serviço de Lançamentos
│   │   ├── src/
│   │   │   ├── lancamentos/  # Módulo principal
│   │   │   ├── health/       # Health check
│   │   │   └── common/       # Interceptors, filters
│   │   ├── Dockerfile
│   │   └── jest-e2e.json
│   └── consolidado/          # Serviço de Consolidado
│       ├── src/
│       │   ├── consolidado/ # Módulo principal
│       │   ├── health/       # Health check
│       │   └── common/       # Interceptors, filters
│       ├── Dockerfile
│       └── jest-e2e.json
├── docs/                      # Documentação completa
│   ├── 01-dominios-e-capacidades.md
│   ├── 02-requisitos-funcionais-nao-funcionais.md
│   ├── 03-arquitetura-alvo.md
│   ├── 04-decisoes-arquiteturais-ADRs.md
│   ├── 05-evolucao-futura-mensageria.md
│   ├── 06-observabilidade-e-seguranca.md
│   └── 07-estimativa-custos-infraestrutura.md
├── infra/
│   └── k6/
│       └── load_consolidado.js  # Script de teste de carga
├── docker-compose.yml
├── package.json
├── nest-cli.json
├── tsconfig.json
└── README.md
```

## Tecnologias Utilizadas

- **NestJS** - Framework Node.js
- **TypeScript** - Linguagem de programação
- **TypeORM** - ORM para PostgreSQL
- **PostgreSQL** - Banco de dados relacional
- **Docker** - Containerização
- **Jest** - Framework de testes
- **k6** - Ferramenta de teste de carga
- **class-validator** - Validação de DTOs
- **Swagger/OpenAPI** - Documentação interativa da API

## Decisões Arquiteturais

Principais decisões documentadas em ADRs:

- **ADR-001:** Escolha de NestJS + TypeScript
- **ADR-002:** Uso de PostgreSQL e esquema compartilhado no MVP
- **ADR-003:** Sem mensageria no MVP (fila prevista como evolução)

Veja detalhes em [`docs/04-decisoes-arquiteturais-ADRs.md`](./docs/04-decisoes-arquiteturais-ADRs.md).

## Evolução Futura

A arquitetura está preparada para evolução com mensageria:

- Serviço de lançamentos publicando eventos
- Serviço de consolidado consumindo eventos assincronamente
- Desacoplamento total entre serviços
- Maior escalabilidade e resiliência

Veja detalhes em [`docs/05-evolucao-futura-mensageria.md`](./docs/05-evolucao-futura-mensageria.md).

## Troubleshooting

### Serviços não iniciam

1. Verifique se o PostgreSQL está rodando:
   ```bash
   docker ps
   ```

2. Verifique os logs:
   ```bash
   docker-compose logs lancamentos
   docker-compose logs consolidado
   ```

### Erro de conexão com banco

1. Verifique se o banco está acessível:
   ```bash
   docker-compose exec postgres psql -U postgres -d fluxo_caixa
   ```

2. Verifique as variáveis de ambiente no docker-compose.yml

### Testes falhando

1. Certifique-se de que o banco está rodando
2. Execute `npm install` para garantir dependências atualizadas
3. Verifique se as portas 3000 e 3001 estão livres

## Licença

Este projeto foi desenvolvido como desafio técnico de arquitetura.

## Autor

Desenvolvido como parte de um desafio técnico de arquitetura de soluções.

---

**Última atualização:** Janeiro 2025

