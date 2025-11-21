# Observabilidade e Segurança

## Observabilidade

### Logs

#### Estrutura Atual (MVP)

O sistema implementa logs estruturados básicos através de um `LoggingInterceptor` que registra:

- **Requisições HTTP:**
  - Método HTTP
  - URL
  - Status code
  - Tempo de resposta
  - Query parameters
  - Body (quando aplicável)

- **Erros:**
  - Método HTTP
  - URL
  - Status code
  - Mensagem de erro
  - Stack trace (em desenvolvimento)

**Exemplo de Log:**

```
[LoggingInterceptor] POST /lancamentos 201 - 45ms - Query: {} - Body: {"data":"2025-01-15","tipo":"CREDITO","valor":100}
[HttpExceptionFilter] POST /lancamentos - 400 - Error: Validation failed
```

#### Evolução Futura: Logs Estruturados (JSON)

Para produção, recomenda-se migrar para logs estruturados em JSON:

```typescript
this.logger.log({
  timestamp: new Date().toISOString(),
  level: 'info',
  service: 'lancamentos',
  method: 'POST',
  path: '/lancamentos',
  statusCode: 201,
  responseTime: 45,
  requestId: request.id,
  userId: request.user?.id,
});
```

**Ferramentas Recomendadas:**
- **Winston** ou **Pino** para logging estruturado
- **ELK Stack** (Elasticsearch, Logstash, Kibana) para agregação
- **CloudWatch** (AWS) ou **Stackdriver** (GCP) em cloud

### Métricas

#### Métricas Atuais (MVP)

O sistema não coleta métricas automaticamente no MVP, mas está preparado para evolução.

#### Métricas Recomendadas para Produção

**Métricas de Aplicação:**

1. **Latência:**
   - p50 (mediana)
   - p95
   - p99
   - Tempo médio de resposta

2. **Throughput:**
   - Requests per second (RPS)
   - Eventos processados por segundo

3. **Taxa de Erro:**
   - Taxa de erro HTTP (4xx, 5xx)
   - Taxa de erro no processamento de eventos

4. **Recursos:**
   - Uso de CPU
   - Uso de memória
   - Uso de disco

**Métricas de Negócio:**

1. **Lançamentos:**
   - Total de lançamentos criados por dia
   - Distribuição por tipo (CREDITO/DEBITO)
   - Valor total processado

2. **Consolidado:**
   - Número de consultas por dia
   - Datas mais consultadas
   - Cache hit rate (quando implementado)

#### Implementação com Prometheus

**Dependências:**

```json
{
  "dependencies": {
    "@willsoto/nestjs-prometheus": "^5.0.0",
    "prom-client": "^15.0.0"
  }
}
```

**Exemplo de Métricas:**

```typescript
import { Counter, Histogram } from 'prom-client';

const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
});

const lancamentosCreated = new Counter({
  name: 'lancamentos_created_total',
  help: 'Total number of lancamentos created',
  labelNames: ['tipo'],
});
```

**Dashboard Grafana:**

- Gráfico de latência (p50, p95, p99)
- Taxa de requisições por segundo
- Taxa de erro
- Uso de recursos (CPU, memória)

### Rastreamento (Tracing)

#### Visão Geral

Rastreamento distribuído permite acompanhar uma requisição através de múltiplos serviços.

**Ferramentas Recomendadas:**
- **Jaeger** (OpenTracing)
- **Zipkin** (OpenTracing)
- **AWS X-Ray** (cloud)
- **Datadog APM** (cloud)

#### Implementação Futura

```typescript
import { TraceService } from '@nestjs/observability';

@Injectable()
export class LancamentosService {
  constructor(private traceService: TraceService) {}

  async create(dto: CreateLancamentoDto) {
    const span = this.traceService.startSpan('create_lancamento');
    
    try {
      const lancamento = await this.lancamentoRepository.save(dto);
      span.setTag('lancamento.id', lancamento.id);
      span.finish();
      return lancamento;
    } catch (error) {
      span.setTag('error', true);
      span.finish();
      throw error;
    }
  }
}
```

### Health Checks

#### Implementação Atual

Cada serviço expõe um endpoint `/health` que retorna:

```json
{
  "status": "ok",
  "service": "lancamentos",
  "version": "1.0.0",
  "timestamp": "2025-01-15T10:30:00.000Z"
}
```

#### Evolução: Health Check Detalhado

```typescript
@Get('health')
async getHealth() {
  const dbHealth = await this.checkDatabase();
  const brokerHealth = await this.checkMessageBroker();
  
  const isHealthy = dbHealth && brokerHealth;
  
  return {
    status: isHealthy ? 'ok' : 'degraded',
    service: 'lancamentos',
    version: '1.0.0',
    checks: {
      database: dbHealth ? 'ok' : 'error',
      messageBroker: brokerHealth ? 'ok' : 'error',
    },
    timestamp: new Date().toISOString(),
  };
}
```

**Uso em Orquestradores:**
- Kubernetes: `livenessProbe` e `readinessProbe`
- Docker Swarm: healthcheck no docker-compose
- ECS: healthcheck na task definition

## Segurança

### Segurança no MVP

O MVP implementa segurança básica:

1. **Validação de Entrada:**
   - `class-validator` valida todos os DTOs
   - Sanitização de inputs
   - Rejeição de dados inválidos

2. **Tratamento de Erros:**
   - Mensagens de erro não expõem informações sensíveis
   - Stack traces apenas em desenvolvimento

3. **Logs:**
   - Não logam dados sensíveis (senhas, tokens)
   - Logs de erro não expõem detalhes internos

### Evolução: Autenticação e Autorização

#### JWT (JSON Web Tokens)

**Implementação:**

```typescript
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1h' },
    }),
  ],
  providers: [JwtStrategy],
})
export class AuthModule {}
```

**Guards:**

```typescript
@Controller('lancamentos')
@UseGuards(JwtAuthGuard)
export class LancamentosController {
  // Endpoints protegidos
}
```

#### RBAC (Role-Based Access Control)

```typescript
@Roles('ADMIN', 'FINANCEIRO')
@Post('lancamentos')
async create(@Body() dto: CreateLancamentoDto) {
  // Apenas usuários com roles ADMIN ou FINANCEIRO podem criar
}
```

### HTTPS/TLS

**Recomendação:**
- Usar HTTPS em produção
- Certificados SSL/TLS (Let's Encrypt, AWS Certificate Manager)
- Redirecionar HTTP para HTTPS

**Nginx como Reverse Proxy:**

```nginx
server {
    listen 443 ssl;
    server_name api.example.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Rate Limiting

**Implementação com `@nestjs/throttler`:**

```typescript
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 100, // 100 requisições por minuto
    }),
  ],
})
export class AppModule {}
```

**Uso:**

```typescript
@Controller('lancamentos')
@UseGuards(ThrottlerGuard)
export class LancamentosController {
  // Endpoints com rate limiting
}
```

### CORS

**Configuração:**

```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
});
```

### Validação e Sanitização

**Já implementado no MVP:**
- `class-validator` para validação
- `class-transformer` para transformação
- Rejeição de propriedades não permitidas (`forbidNonWhitelisted`)

**Evolução:**
- Sanitização de HTML (prevenir XSS)
- Validação de tamanho de payload
- Validação de tipos de arquivo (se houver uploads)

### Segurança de Banco de Dados

**Boas Práticas:**

1. **Credenciais:**
   - Usar variáveis de ambiente
   - Rotacionar senhas regularmente
   - Usar usuários com permissões mínimas necessárias

2. **Conexões:**
   - Usar SSL/TLS para conexões com banco
   - Pool de conexões configurado adequadamente
   - Timeout de conexão

3. **Queries:**
   - Usar TypeORM (prevenção de SQL injection)
   - Validar inputs antes de queries
   - Usar prepared statements

### Segurança de Containers

**Dockerfile Seguro:**

```dockerfile
# Usar usuário não-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

USER nestjs

# Não expor portas desnecessárias
EXPOSE 3000

# Usar imagens oficiais e atualizadas
FROM node:18-alpine
```

**Docker Compose:**

```yaml
services:
  lancamentos:
    security_opt:
      - no-new-privileges:true
    read_only: true
    tmpfs:
      - /tmp
```

## Monitoramento em Produção

### Stack Recomendado

1. **Logs:** ELK Stack ou CloudWatch
2. **Métricas:** Prometheus + Grafana
3. **Tracing:** Jaeger ou AWS X-Ray
4. **Alertas:** Prometheus Alertmanager ou PagerDuty

### Alertas Críticos

1. **Disponibilidade:**
   - Serviço offline por > 1 minuto
   - Taxa de erro > 5%
   - Latência p95 > 1s

2. **Recursos:**
   - CPU > 80% por > 5 minutos
   - Memória > 90%
   - Disco > 85%

3. **Negócio:**
   - Número de lançamentos anormalmente baixo/alto
   - Saldo negativo não esperado

## Conclusão

O MVP implementa observabilidade e segurança básicas adequadas para desenvolvimento e testes. Para produção, recomenda-se evoluir com:

1. **Logs estruturados** (JSON)
2. **Métricas** (Prometheus)
3. **Tracing** (Jaeger)
4. **Autenticação** (JWT)
5. **HTTPS/TLS**
6. **Rate limiting**
7. **Monitoramento** completo

A arquitetura atual está preparada para essas evoluções sem grandes refatorações.

