import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('ConsolidadoController (e2e)', () => {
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

  describe('/consolidado (GET)', () => {
    it('deve retornar saldo consolidado de uma data', () => {
      return request(app.getHttpServer())
        .get('/consolidado?data=2025-01-15')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('saldo');
          expect(typeof res.body.saldo).toBe('number');
        });
    });

    it('deve retornar saldo 0 quando não existe registro', () => {
      return request(app.getHttpServer())
        .get('/consolidado?data=2099-12-31')
        .expect(200)
        .expect((res) => {
          expect(res.body.saldo).toBe(0);
        });
    });

    it('deve retornar erro 500 se data não for fornecida', () => {
      return request(app.getHttpServer())
        .get('/consolidado')
        .expect(500);
    });
  });

  describe('/health (GET)', () => {
    it('deve retornar status ok', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body.status).toBe('ok');
          expect(res.body.service).toBe('consolidado');
        });
    });
  });
});

