import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConsolidadoService } from './consolidado.service';
import { SaldoDiario } from './entities/saldo-diario.entity';

describe('ConsolidadoService', () => {
  let service: ConsolidadoService;
  let saldoDiarioRepository: any;

  beforeEach(async () => {
    saldoDiarioRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ConsolidadoService,
        {
          provide: getRepositoryToken(SaldoDiario),
          useValue: saldoDiarioRepository,
        },
      ],
    }).compile();

    service = module.get<ConsolidadoService>(ConsolidadoService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('getSaldoByDate', () => {
    it('deve retornar saldo quando existe registro', async () => {
      const data = '2025-01-15';
      const saldoDiarioMock = {
        data: new Date(data),
        saldo: 150.5,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      saldoDiarioRepository.findOne.mockResolvedValue(saldoDiarioMock);

      const result = await service.getSaldoByDate(data);

      expect(result).toEqual({
        data,
        saldo: 150.5,
      });
      expect(saldoDiarioRepository.findOne).toHaveBeenCalled();
    });

    it('deve retornar saldo 0 quando não existe registro', async () => {
      const data = '2025-01-15';

      saldoDiarioRepository.findOne.mockResolvedValue(null);

      const result = await service.getSaldoByDate(data);

      expect(result).toEqual({
        data,
        saldo: 0,
      });
    });
  });
});

