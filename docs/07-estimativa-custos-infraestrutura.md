# 💰 Estimativa de Custos de Infraestrutura - Versão Final

## 📋 Sumário Executivo

Este documento apresenta estimativas de custos mensais para a arquitetura de produção do sistema de Fluxo de Caixa, considerando a versão evoluída com mensageria, observabilidade completa e alta disponibilidade.

**Cenários considerados:**
- **Cenário 1: MVP Escalado** - Arquitetura atual com melhorias de infraestrutura
- **Cenário 2: Arquitetura Evoluída** - Com mensageria, observabilidade e alta disponibilidade
- **Cenário 3: Alta Escala** - Para suportar crescimento significativo

---

## 🏗️ Arquitetura de Produção (Versão Final)

### Componentes da Infraestrutura

1. **Aplicações**
   - Serviço de Lançamentos (NestJS)
   - Serviço de Consolidado (NestJS)
   - API Gateway (Kong/Nginx)

2. **Banco de Dados**
   - PostgreSQL (RDS/Cloud SQL)
   - Redis (Cache)

3. **Mensageria**
   - Apache Kafka / Amazon MSK / Azure Event Hubs

4. **Observabilidade**
   - Prometheus (Métricas)
   - Grafana (Dashboards)
   - Jaeger/Zipkin (Tracing)
   - ELK Stack (Logs)

5. **Infraestrutura Base**
   - Load Balancer
   - Container Orchestration (Kubernetes/EKS/AKS)
   - Container Registry
   - CDN (se necessário)

6. **Segurança**
   - WAF (Web Application Firewall)
   - SSL/TLS Certificates
   - Secrets Management

---

## 💵 Estimativa de Custos por Provedor

### 🌐 AWS (Amazon Web Services)

#### Cenário 1: MVP Escalado (Produção Básica)

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **EC2 Instances** | | | |
| - Lançamentos (2x t3.medium) | 2 vCPU, 4GB RAM | $60.00 | Alta disponibilidade |
| - Consolidado (2x t3.medium) | 2 vCPU, 4GB RAM | $60.00 | Alta disponibilidade |
| - API Gateway (1x t3.small) | 2 vCPU, 2GB RAM | $15.00 | |
| **RDS PostgreSQL** | | | |
| - db.t3.medium (Multi-AZ) | 2 vCPU, 4GB RAM, 100GB | $150.00 | Backup automático incluído |
| **ElastiCache Redis** | | | |
| - cache.t3.micro | 2 vCPU, 0.5GB RAM | $15.00 | Cache básico |
| **Load Balancer** | | | |
| - Application Load Balancer | 1 ALB | $20.00 | Tráfego até 10GB |
| **Storage** | | | |
| - EBS Volumes | 200GB total | $20.00 | |
| - S3 (Logs/Backups) | 100GB | $3.00 | |
| **Networking** | | | |
| - Data Transfer | 100GB out | $9.00 | |
| - VPC/NAT Gateway | 1 NAT Gateway | $32.00 | |
| **Monitoramento** | | | |
| - CloudWatch | Básico | $10.00 | Métricas e logs |
| **Total Mensal** | | | **$394.00** |

**Custo Anual Estimado: $4,728.00**

---

#### Cenário 2: Arquitetura Evoluída (Produção Completa)

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **EKS (Kubernetes)** | | | |
| - Cluster EKS | 1 cluster | $73.00 | Custo base do cluster |
| - Node Group (3x t3.large) | 3 nodes, 4 vCPU, 16GB cada | $270.00 | Auto-scaling |
| **RDS PostgreSQL** | | | |
| - db.r5.large (Multi-AZ) | 2 vCPU, 16GB RAM, 500GB | $400.00 | Alta performance |
| **ElastiCache Redis** | | | |
| - cache.r5.large | 2 vCPU, 13GB RAM | $200.00 | Cache robusto |
| **Amazon MSK (Kafka)** | | | |
| - kafka.m5.large (3 brokers) | 3 brokers, 2 vCPU, 8GB cada | $450.00 | Mensageria distribuída |
| **Load Balancer** | | | |
| - Application Load Balancer | 1 ALB | $25.00 | Tráfego até 50GB |
| **Storage** | | | |
| - EBS Volumes | 1TB total | $100.00 | |
| - S3 (Logs/Backups) | 500GB | $12.00 | |
| **Networking** | | | |
| - Data Transfer | 500GB out | $45.00 | |
| - VPC/NAT Gateway | 2 NAT Gateways | $64.00 | Alta disponibilidade |
| **Observabilidade** | | | |
| - CloudWatch | Completo | $50.00 | Métricas, logs, alarms |
| - X-Ray (Tracing) | Básico | $20.00 | Distributed tracing |
| **Segurança** | | | |
| - AWS WAF | Básico | $10.00 | Proteção DDoS |
| - AWS Secrets Manager | 100 secrets | $5.00 | Gerenciamento de secrets |
| - Certificate Manager | SSL/TLS | $0.00 | Gratuito |
| **Container Registry** | | | |
| - ECR | 50GB storage | $5.00 | |
| **Total Mensal** | | | **$1,729.00** |

**Custo Anual Estimado: $20,748.00**

---

#### Cenário 3: Alta Escala (Crescimento Significativo)

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **EKS (Kubernetes)** | | | |
| - Cluster EKS | 1 cluster | $73.00 | |
| - Node Group (5x t3.xlarge) | 5 nodes, 4 vCPU, 16GB cada | $750.00 | Auto-scaling agressivo |
| **RDS PostgreSQL** | | | |
| - db.r5.xlarge (Multi-AZ) | 4 vCPU, 32GB RAM, 1TB | $1,200.00 | Alta performance |
| - Read Replicas (2x) | 2 réplicas | $600.00 | Distribuição de leitura |
| **ElastiCache Redis** | | | |
| - cache.r5.xlarge (Cluster) | 3 nodes, 4 vCPU, 26GB cada | $900.00 | Cache distribuído |
| **Amazon MSK (Kafka)** | | | |
| - kafka.m5.xlarge (5 brokers) | 5 brokers, 4 vCPU, 16GB cada | $1,500.00 | Alta throughput |
| **Load Balancer** | | | |
| - Application Load Balancer | 2 ALBs | $50.00 | Multi-region |
| **Storage** | | | |
| - EBS Volumes | 2TB total | $200.00 | |
| - S3 (Logs/Backups) | 2TB | $46.00 | |
| **Networking** | | | |
| - Data Transfer | 2TB out | $180.00 | |
| - VPC/NAT Gateway | 3 NAT Gateways | $96.00 | Multi-AZ |
| **Observabilidade** | | | |
| - CloudWatch | Completo | $150.00 | |
| - X-Ray (Tracing) | Completo | $100.00 | |
| **Segurança** | | | |
| - AWS WAF | Avançado | $50.00 | |
| - AWS Secrets Manager | 500 secrets | $20.00 | |
| - AWS Shield Advanced | DDoS Protection | $3,000.00 | Opcional - proteção avançada |
| **CDN** | | | |
| - CloudFront | 1TB transfer | $85.00 | |
| **Container Registry** | | | |
| - ECR | 200GB storage | $20.00 | |
| **Total Mensal** | | | **$9,020.00** (sem Shield) / **$12,020.00** (com Shield) |

**Custo Anual Estimado: $108,240.00** (sem Shield) / **$144,240.00** (com Shield)

---

### ☁️ Azure (Microsoft Azure)

#### Cenário 1: MVP Escalado

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **Virtual Machines** | | | |
| - Lançamentos (2x Standard_B2s) | 2 vCPU, 4GB RAM | $60.00 | |
| - Consolidado (2x Standard_B2s) | 2 vCPU, 4GB RAM | $60.00 | |
| - API Gateway (1x Standard_B1s) | 1 vCPU, 1GB RAM | $15.00 | |
| **Azure Database for PostgreSQL** | | | |
| - General Purpose, 2 vCores, 100GB | Multi-AZ | $180.00 | |
| **Azure Cache for Redis** | | | |
| - Basic C0 (250MB) | Cache básico | $15.00 | |
| **Load Balancer** | | | |
| - Standard Load Balancer | 1 LB | $25.00 | |
| **Storage** | | | |
| - Managed Disks | 200GB | $30.00 | |
| - Blob Storage | 100GB | $2.00 | |
| **Networking** | | | |
| - Data Transfer | 100GB out | $9.00 | |
| **Monitoramento** | | | |
| - Azure Monitor | Básico | $15.00 | |
| **Total Mensal** | | | **$411.00** |

**Custo Anual Estimado: $4,932.00**

---

#### Cenário 2: Arquitetura Evoluída

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **AKS (Kubernetes)** | | | |
| - Cluster AKS | 1 cluster | $73.00 | Custo base |
| - Node Pool (3x Standard_D2s_v3) | 3 nodes, 2 vCPU, 8GB cada | $270.00 | |
| **Azure Database for PostgreSQL** | | | |
| - General Purpose, 4 vCores, 500GB | Multi-AZ | $600.00 | |
| **Azure Cache for Redis** | | | |
| - Standard C1 (6GB) | Cache robusto | $150.00 | |
| **Azure Event Hubs** | | | |
| - Standard Tier, 3 Throughput Units | Mensageria | $300.00 | |
| **Load Balancer** | | | |
| - Standard Load Balancer | 1 LB | $30.00 | |
| **Storage** | | | |
| - Managed Disks | 1TB | $150.00 | |
| - Blob Storage | 500GB | $10.00 | |
| **Networking** | | | |
| - Data Transfer | 500GB out | $45.00 | |
| **Observabilidade** | | | |
| - Azure Monitor | Completo | $80.00 | |
| - Application Insights | Tracing | $30.00 | |
| **Segurança** | | | |
| - Azure WAF | Básico | $15.00 | |
| - Key Vault | Secrets | $5.00 | |
| **Container Registry** | | | |
| - Azure Container Registry | 50GB | $5.00 | |
| **Total Mensal** | | | **$1,826.00** |

**Custo Anual Estimado: $21,912.00**

---

### 🔵 GCP (Google Cloud Platform)

#### Cenário 1: MVP Escalado

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **Compute Engine** | | | |
| - Lançamentos (2x n1-standard-2) | 2 vCPU, 7.5GB RAM | $70.00 | |
| - Consolidado (2x n1-standard-2) | 2 vCPU, 7.5GB RAM | $70.00 | |
| - API Gateway (1x n1-standard-1) | 1 vCPU, 3.75GB RAM | $25.00 | |
| **Cloud SQL (PostgreSQL)** | | | |
| - db-n1-standard-2, 100GB | Multi-AZ | $200.00 | |
| **Memorystore (Redis)** | | | |
| - Basic Tier, 1GB | Cache básico | $30.00 | |
| **Load Balancer** | | | |
| - HTTP(S) Load Balancer | 1 LB | $25.00 | |
| **Storage** | | | |
| - Persistent Disks | 200GB | $30.00 | |
| - Cloud Storage | 100GB | $2.00 | |
| **Networking** | | | |
| - Data Transfer | 100GB out | $12.00 | |
| **Monitoramento** | | | |
| - Cloud Monitoring | Básico | $10.00 | |
| **Total Mensal** | | | **$474.00** |

**Custo Anual Estimado: $5,688.00**

---

#### Cenário 2: Arquitetura Evoluída

| Componente | Especificação | Custo Mensal (USD) | Observações |
|------------|---------------|---------------------|-------------|
| **GKE (Kubernetes)** | | | |
| - Cluster GKE | 1 cluster | $73.00 | |
| - Node Pool (3x n1-standard-4) | 3 nodes, 4 vCPU, 15GB cada | $360.00 | |
| **Cloud SQL (PostgreSQL)** | | | |
| - db-n1-highmem-4, 500GB | Multi-AZ | $800.00 | |
| **Memorystore (Redis)** | | | |
| - Standard Tier, 13GB | Cache robusto | $200.00 | |
| **Pub/Sub** | | | |
| - Standard Tier | Mensageria | $250.00 | |
| **Load Balancer** | | | |
| - HTTP(S) Load Balancer | 1 LB | $30.00 | |
| **Storage** | | | |
| - Persistent Disks | 1TB | $150.00 | |
| - Cloud Storage | 500GB | $10.00 | |
| **Networking** | | | |
| - Data Transfer | 500GB out | $60.00 | |
| **Observabilidade** | | | |
| - Cloud Monitoring | Completo | $50.00 | |
| - Cloud Trace | Tracing | $20.00 | |
| **Segurança** | | | |
| - Cloud Armor | WAF | $15.00 | |
| - Secret Manager | Secrets | $5.00 | |
| **Container Registry** | | | |
| - Artifact Registry | 50GB | $5.00 | |
| **Total Mensal** | | | **$2,018.00** |

**Custo Anual Estimado: $24,216.00**

---

## 📊 Comparativo de Custos

### Cenário 1: MVP Escalado

| Provedor | Custo Mensal (USD) | Custo Anual (USD) |
|----------|-------------------|-------------------|
| **AWS** | $394.00 | $4,728.00 |
| **Azure** | $411.00 | $4,932.00 |
| **GCP** | $474.00 | $5,688.00 |

**Recomendação:** AWS oferece melhor custo-benefício para MVP.

---

### Cenário 2: Arquitetura Evoluída

| Provedor | Custo Mensal (USD) | Custo Anual (USD) |
|----------|-------------------|-------------------|
| **AWS** | $1,729.00 | $20,748.00 |
| **Azure** | $1,826.00 | $21,912.00 |
| **GCP** | $2,018.00 | $24,216.00 |

**Recomendação:** AWS continua sendo a opção mais econômica.

---

## 💡 Otimizações de Custo

### Estratégias para Reduzir Custos

1. **Reserved Instances / Committed Use Discounts**
   - **Economia:** 30-40% em instâncias de longa duração
   - **Aplicável:** EC2, RDS, ElastiCache
   - **Impacto:** Redução de ~$500-700/mês no Cenário 2

2. **Spot Instances / Preemptible VMs**
   - **Economia:** 50-70% em workloads tolerantes a interrupções
   - **Aplicável:** Workers, processamento assíncrono
   - **Impacto:** Redução de ~$200-300/mês

3. **Auto-scaling Inteligente**
   - **Economia:** Reduz custos em períodos de baixa demanda
   - **Aplicável:** Todos os serviços
   - **Impacto:** Redução de ~$200-400/mês

4. **Armazenamento em Camadas**
   - **Economia:** Usar S3 Glacier/Archive para backups antigos
   - **Aplicável:** Backups, logs históricos
   - **Impacto:** Redução de ~$50-100/mês

5. **Otimização de Banco de Dados**
   - **Economia:** Right-sizing baseado em métricas reais
   - **Aplicável:** RDS, Cloud SQL
   - **Impacto:** Redução de ~$100-200/mês

### Custo Otimizado (Cenário 2 com otimizações)

| Provedor | Custo Mensal Original | Custo Otimizado | Economia |
|----------|----------------------|-----------------|----------|
| **AWS** | $1,729.00 | **$1,200.00** | $529.00 (30%) |
| **Azure** | $1,826.00 | **$1,280.00** | $546.00 (30%) |
| **GCP** | $2,018.00 | **$1,410.00** | $608.00 (30%) |

---

## 📈 Projeção de Crescimento

### Modelo de Escalonamento

**Assumindo crescimento de 20% ao ano:**

| Ano | Requisições/Dia | Custo Mensal Estimado (AWS) | Custo Anual |
|-----|----------------|----------------------------|-------------|
| **Ano 1** | 100K | $1,200.00 | $14,400.00 |
| **Ano 2** | 120K | $1,440.00 | $17,280.00 |
| **Ano 3** | 144K | $1,728.00 | $20,736.00 |
| **Ano 4** | 173K | $2,074.00 | $24,888.00 |
| **Ano 5** | 207K | $2,489.00 | $29,868.00 |

**Total 5 anos:** ~$106,172.00

---

## 🎯 Recomendações Finais

### Para MVP Escalado (Produção Inicial)
- **Provedor:** AWS
- **Custo Mensal:** ~$400-500
- **Justificativa:** Melhor custo-benefício, ecossistema maduro

### Para Arquitetura Evoluída (Produção Completa)
- **Provedor:** AWS
- **Custo Mensal:** ~$1,200-1,700 (com otimizações)
- **Justificativa:** 
  - Melhor integração com serviços gerenciados
  - MSK (Kafka) bem integrado
  - EKS maduro e estável

### Considerações Adicionais

1. **Licenças de Software**
   - NestJS: Open Source (gratuito)
   - PostgreSQL: Open Source (gratuito)
   - Kafka: Open Source (gratuito)
   - **Total:** $0.00

2. **Custos de Desenvolvimento/Mantimento**
   - Não incluídos nesta estimativa
   - Considerar separadamente

3. **Custos de Backup e Disaster Recovery**
   - Incluídos parcialmente nos custos de storage
   - Backup cross-region: +$50-100/mês

4. **Custos de Segurança Avançada**
   - WAF básico: incluído
   - WAF avançado: +$50-100/mês
   - DDoS Protection: +$3,000/mês (opcional)

---

## 📝 Notas Importantes

1. **Preços são estimativas** baseadas em preços públicos (novembro 2025)
2. **Custos podem variar** conforme região, uso real e negociações comerciais
3. **Descontos corporativos** podem reduzir custos em 10-20%
4. **Custos de transferência** podem aumentar significativamente com alto tráfego
5. **Monitoramento contínuo** é essencial para otimização de custos

---

## 🔄 Revisão e Atualização

Esta estimativa deve ser revisada:
- **Trimestralmente** para ajustes de preços
- **Quando houver mudanças** significativas na arquitetura
- **Após 6 meses** de operação para comparação com custos reais

---

**Última atualização:** Novembro 2025  
**Próxima revisão:** Fevereiro 2026

