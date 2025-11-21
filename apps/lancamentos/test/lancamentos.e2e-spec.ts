import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { TipoLancamento } from '../src/lancamentos/entities/lancamento.entity';

describe('LancamentosController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/lancamentos (POST)', () => {
    it('deve criar um lançamento de crédito', () => {
      return request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: TipoLancamento.CREDITO,
          valor: 100.0,
          descricao: 'Teste crédito',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.tipo).toBe(TipoLancamento.CREDITO);
          expect(res.body.valor).toBe('100.00');
        });
    });

    it('deve criar um lançamento de débito', () => {
      return request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: TipoLancamento.DEBITO,
          valor: 50.0,
          descricao: 'Teste débito',
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.tipo).toBe(TipoLancamento.DEBITO);
        });
    });

    it('deve retornar erro 400 para valor inválido', () => {
      return request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: TipoLancamento.CREDITO,
          valor: -10,
        })
        .expect(400);
    });

    it('deve retornar erro 400 para tipo inválido', () => {
      return request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: 'INVALIDO',
          valor: 100.0,
        })
        .expect(400);
    });
  });

  describe('/lancamentos (GET)', () => {
    it('deve retornar lançamentos de uma data', () => {
      return request(app.getHttpServer())
        .get('/lancamentos?data=2025-01-15')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('deve retornar erro 500 se data não for fornecida', () => {
      return request(app.getHttpServer())
        .get('/lancamentos')
        .expect(500);
    });
  });

  describe('/lancamentos/:id (PATCH)', () => {
    let lancamentoId: string;

    beforeAll(async () => {
      // Criar um lançamento para atualizar
      const response = await request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: TipoLancamento.CREDITO,
          valor: 100.0,
          descricao: 'Original',
        });
      lancamentoId = response.body.id;
    });

    it('deve atualizar um lançamento', () => {
      return request(app.getHttpServer())
        .patch(`/lancamentos/${lancamentoId}`)
        .send({
          valor: 200.0,
          descricao: 'Atualizado',
        })
        .expect(200)
        .expect((res) => {
          expect(res.body.valor).toBe('200.00');
          expect(res.body.descricao).toBe('Atualizado');
        });
    });

    it('deve retornar erro 404 se lançamento não existir', () => {
      return request(app.getHttpServer())
        .patch('/lancamentos/00000000-0000-0000-0000-000000000000')
        .send({
          valor: 200.0,
        })
        .expect(404);
    });
  });

  describe('/lancamentos/:id (DELETE)', () => {
    let lancamentoId: string;

    beforeAll(async () => {
      // Criar um lançamento para deletar
      const response = await request(app.getHttpServer())
        .post('/lancamentos')
        .send({
          data: '2025-01-15',
          tipo: TipoLancamento.DEBITO,
          valor: 50.0,
          descricao: 'Para deletar',
        });
      lancamentoId = response.body.id;
    });

    it('deve fazer soft delete de um lançamento', () => {
      return request(app.getHttpServer())
        .delete(`/lancamentos/${lancamentoId}`)
        .expect(204);
    });

    it('deve retornar erro 404 se lançamento não existir', () => {
      return request(app.getHttpServer())
        .delete('/lancamentos/00000000-0000-0000-0000-000000000000')
        .expect(404);
    });

    it('não deve retornar lançamento deletado na listagem', async () => {
      // Verificar que o lançamento deletado não aparece na listagem
      const response = await request(app.getHttpServer())
        .get('/lancamentos?data=2025-01-15')
        .expect(200);

      const lancamentoDeletado = response.body.find(
        (l: any) => l.id === lancamentoId,
      );
      expect(lancamentoDeletado).toBeUndefined();
    });
  });

  describe('/health (GET)', () => {
    it('deve retornar status ok', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('ok');
          expect(res.body.service).toBe('lancamentos');
        });
    });
  });
});

