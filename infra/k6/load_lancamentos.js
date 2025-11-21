import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    constant_arrival_rate: {
      executor: 'constant-arrival-rate',
      rate: 60,                      // Exatamente 60 requisições por segundo
      timeUnit: '1s',                // Por segundo
      duration: '30s',               // Por 30 segundos
      preAllocatedVUs: 60,           // Pré-alocar VUs suficientes
      maxVUs: 120,                   // Máximo de VUs se necessário (para compensar latência)
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% das requisições devem ser < 500ms
    http_req_failed: ['rate<0.05'],   // Taxa de erro < 5% (baseado em status HTTP != 2xx/3xx)
    http_reqs: ['rate>=55'],          // Garantir pelo menos 55 req/s (considera overhead de inicialização)
  },
};

// URL base para requisições
// No Docker Compose: usa nome do serviço (lancamentos) - configurado via env
// Localmente: usa localhost
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
// Garantir que a data seja apenas YYYY-MM-DD (sem hora)
let DATA_TESTE = __ENV.DATA_TESTE || '2025-11-19';
// Se vier com hora, extrair apenas a data
if (DATA_TESTE.includes(' ')) {
  DATA_TESTE = DATA_TESTE.split(' ')[0];
}

export default function () {
  const url = `${BASE_URL}/lancamentos`;
  
  // Gerar valores aleatórios para variar os lançamentos
  const valor = Math.random() * 1000 + 10; // Entre 10 e 1010
  const tipo = Math.random() > 0.5 ? 'CREDITO' : 'DEBITO';
  const descricao = `Teste k6 - ${tipo} - ${valor.toFixed(2)}`;
  
  const payload = JSON.stringify({
    data: DATA_TESTE,
    tipo: tipo,
    valor: parseFloat(valor.toFixed(2)),
    descricao: descricao,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
    tags: { name: 'PostLancamento' },
    timeout: '10s',
  };

  const response = http.post(url, payload, params);

  // Verificar apenas status HTTP e tempo de resposta
  // O k6 considera http_req_failed baseado no status HTTP (não nos checks)
  // Status 2xx e 3xx são considerados sucesso
  check(response, {
    'status is 201': (r) => r.status === 201,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  // Sem sleep - o executor constant-arrival-rate controla a taxa automaticamente (60 req/s)
}

export function handleSummary(data) {
  const durationSeconds = data.state.testRunDurationMs / 1000;
  const totalRequests = data.metrics.http_reqs?.values.count || 0;
  const actualRequestsPerSecond = (totalRequests / durationSeconds).toFixed(2);
  const targetRequestsPerSecond = '60.00';
  const errorRate = ((data.metrics.http_req_failed?.values.rate || 0) * 100).toFixed(2);
  const avgDuration = (data.metrics.http_req_duration?.values.avg || 0).toFixed(2);
  const p95Duration = (data.metrics.http_req_duration?.values['p(95)'] || 0).toFixed(2);
  const maxVUs = data.metrics.vus_max?.values.max || 0;
  
  // Verificar se o threshold foi atendido (deve estar próximo de 60 req/s, considera overhead)
  const thresholdMet = parseFloat(actualRequestsPerSecond) >= 55;

  const summary = {
    'stdout': `\n✓ Teste de Carga - Serviço de Lançamentos\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n📊 Configuração:\n   • Executor: constant-arrival-rate\n   • Taxa Alvo: ${targetRequestsPerSecond} requisições/segundo\n   • Duração: 30 segundos\n   • VUs Máximos Utilizados: ${maxVUs}\n\n📈 Resultados:\n   • Total de Requisições: ${totalRequests}\n   • Taxa Real: ${actualRequestsPerSecond} req/s\n   • Taxa Alvo: ${targetRequestsPerSecond} req/s\n   • Taxa de Erro: ${errorRate}%\n   • Tempo Médio: ${avgDuration}ms\n   • Tempo p95: ${p95Duration}ms\n\n✅ Validação:\n   ${thresholdMet ? '✓' : '✗'} Taxa de Requisições: ${actualRequestsPerSecond} req/s ${thresholdMet ? `(≥ 55 req/s ✓ - Meta: ${targetRequestsPerSecond} req/s)` : '(FALHOU)'}\n   ${errorRate < 5 ? '✓' : '✗'} Taxa de Erro: ${errorRate}% ${errorRate < 5 ? '(< 5% ✓)' : '(FALHOU)'}\n   ${p95Duration < 500 ? '✓' : '✗'} Latência p95: ${p95Duration}ms ${p95Duration < 500 ? '(< 500ms ✓)' : '(FALHOU)'}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`,
  };
  return summary;
}

