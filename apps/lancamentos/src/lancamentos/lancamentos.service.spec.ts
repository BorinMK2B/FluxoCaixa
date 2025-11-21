import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { LancamentosService } from './lancamentos.service';
import { Lancamento, TipoLancamento } from './entities/lancamento.entity';
import { SaldoDiario } from './entities/saldo-diario.entity';
import { CreateLancamentoDto } from './dto/create-lancamento.dto';
import { UpdateLancamentoDto } from './dto/update-lancamento.dto';

describe('LancamentosService', () => {
  let service: LancamentosService;
  let lancamentoRepository: any;
  let saldoDiarioRepository: any;
  let dataSource: any;
  let queryRunner: any;

  beforeEach(async () => {
    queryRunner = {
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      rollbackTransaction: jest.fn(),
      release: jest.fn(),
      manager: {
        save: jest.fn(),
        findOne: jest.fn(),
        create: jest.fn(),
      },
    };

    dataSource = {
      createQueryRunner: jest.fn().mockReturnValue(queryRunner),
    };

    lancamentoRepository = {
      create: jest.fn(),
      find: jest.fn(),
    };

    saldoDiarioRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LancamentosService,
        {
          provide: getRepositoryToken(Lancamento),
          useValue: lancamentoRepository,
        },
        {
          provide: getRepositoryToken(SaldoDiario),
          useValue: saldoDiarioRepository,
        },
        {
          provide: DataSource,
          useValue: dataSource,
        },
      ],
    }).compile();

    service = module.get<LancamentosService>(LancamentosService);
  });

  it('deve estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('deve criar um lançamento de crédito e atualizar saldo diário', async () => {
      const createDto: CreateLancamentoDto = {
        data: '2025-01-15',
        tipo: TipoLancamento.CREDITO,
        valor: 100.0,
        descricao: 'Teste crédito',
      };

      const lancamentoMock = {
        id: 'uuid-123',
        ...createDto,
        data: new Date(createDto.data),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const saldoDiarioMock = {
        data: new Date(createDto.data),
        saldo: 50.0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      lancamentoRepository.create.mockReturnValue(lancamentoMock);
      queryRunner.manager.save
        .mockResolvedValueOnce(lancamentoMock)
        .mockResolvedValueOnce({ ...saldoDiarioMock, saldo: 150.0 });
      queryRunner.manager.findOne.mockResolvedValue(saldoDiarioMock);
      queryRunner.manager.create.mockReturnValue(saldoDiarioMock);

      const result = await service.create(createDto);

      expect(result).toBeDefined();
      expect(queryRunner.startTransaction).toHaveBeenCalled();
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
      expect(queryRunner.manager.save).toHaveBeenCalledTimes(2);
    });

    it('deve criar um lançamento de débito e atualizar saldo diário', async () => {
      const createDto: CreateLancamentoDto = {
        data: '2025-01-15',
        tipo: TipoLancamento.DEBITO,
        valor: 50.0,
        descricao: 'Teste débito',
      };

      const lancamentoMock = {
        id: 'uuid-456',
        ...createDto,
        data: new Date(createDto.data),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const saldoDiarioMock = {
        data: new Date(createDto.data),
        saldo: 100.0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      lancamentoRepository.create.mockReturnValue(lancamentoMock);
      queryRunner.manager.save
        .mockResolvedValueOnce(lancamentoMock)
        .mockResolvedValueOnce({ ...saldoDiarioMock, saldo: 50.0 });
      queryRunner.manager.findOne.mockResolvedValue(saldoDiarioMock);
      queryRunner.manager.create.mockReturnValue(saldoDiarioMock);

      const result = await service.create(createDto);

      expect(result).toBeDefined();
      expect(queryRunner.startTransaction).toHaveBeenCalled();
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('deve criar saldo diário se não existir', async () => {
      const createDto: CreateLancamentoDto = {
        data: '2025-01-15',
        tipo: TipoLancamento.CREDITO,
        valor: 100.0,
      };

      const lancamentoMock = {
        id: 'uuid-789',
        ...createDto,
        data: new Date(createDto.data),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const novoSaldoDiario = {
        data: new Date(createDto.data),
        saldo: 100.0,
      };

      lancamentoRepository.create.mockReturnValue(lancamentoMock);
      queryRunner.manager.save
        .mockResolvedValueOnce(lancamentoMock)
        .mockResolvedValueOnce(novoSaldoDiario);
      queryRunner.manager.findOne.mockResolvedValue(null);
      queryRunner.manager.create.mockReturnValue(novoSaldoDiario);

      const result = await service.create(createDto);

      expect(result).toBeDefined();
      expect(queryRunner.manager.create).toHaveBeenCalled();
    });
  });

  describe('findByDate', () => {
    it('deve retornar lançamentos de uma data específica', async () => {
      const data = '2025-01-15';
      const lancamentosMock = [
        {
          id: 'uuid-1',
          data: new Date(data),
          tipo: TipoLancamento.CREDITO,
          valor: 100.0,
        },
      ];

      lancamentoRepository.find.mockResolvedValue(lancamentosMock);

      const result = await service.findByDate(data);

      expect(result).toEqual(lancamentosMock);
      expect(lancamentoRepository.find).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('deve atualizar um lançamento e ajustar saldo diário', async () => {
      const id = 'uuid-123';
      const updateDto: UpdateLancamentoDto = {
        valor: 200.0,
        tipo: TipoLancamento.CREDITO,
      };

      const lancamentoExistente = {
        id,
        data: new Date('2025-01-15'),
        tipo: TipoLancamento.DEBITO,
        valor: 100.0,
        descricao: 'Original',
      };

      const saldoDiarioAntigo = {
        data: new Date('2025-01-15'),
        saldo: 500.0,
      };

      const lancamentoAtualizado = {
        ...lancamentoExistente,
        ...updateDto,
        valor: 200.0,
        tipo: TipoLancamento.CREDITO,
      };

      queryRunner.manager.findOne
        .mockResolvedValueOnce(lancamentoExistente)
        .mockResolvedValueOnce(saldoDiarioAntigo)
        .mockResolvedValueOnce(saldoDiarioAntigo);

      queryRunner.manager.save
        .mockResolvedValueOnce(lancamentoAtualizado)
        .mockResolvedValueOnce({ ...saldoDiarioAntigo, saldo: 600.0 });

      const result = await service.update(id, updateDto);

      expect(result).toBeDefined();
      expect(queryRunner.startTransaction).toHaveBeenCalled();
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('deve lançar NotFoundException se lançamento não existir', async () => {
      const id = 'uuid-inexistente';
      const updateDto: UpdateLancamentoDto = { valor: 200.0 };

      queryRunner.manager.findOne.mockResolvedValue(null);

      await expect(service.update(id, updateDto)).rejects.toThrow(NotFoundException);
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deve fazer soft delete e reverter saldo diário', async () => {
      const id = 'uuid-123';
      const lancamento = {
        id,
        data: new Date('2025-01-15'),
        tipo: TipoLancamento.CREDITO,
        valor: 100.0,
      };

      const saldoDiario = {
        data: new Date('2025-01-15'),
        saldo: 500.0,
      };

      queryRunner.manager.findOne
        .mockResolvedValueOnce(lancamento)
        .mockResolvedValueOnce(saldoDiario);

      queryRunner.manager.save.mockResolvedValue({ ...saldoDiario, saldo: 400.0 });
      queryRunner.manager.softDelete.mockResolvedValue({ affected: 1 });

      await service.remove(id);

      expect(queryRunner.startTransaction).toHaveBeenCalled();
      expect(queryRunner.manager.softDelete).toHaveBeenCalledWith(Lancamento, { id });
      expect(queryRunner.commitTransaction).toHaveBeenCalled();
    });

    it('deve lançar NotFoundException se lançamento não existir', async () => {
      const id = 'uuid-inexistente';

      queryRunner.manager.findOne.mockResolvedValue(null);

      await expect(service.remove(id)).rejects.toThrow(NotFoundException);
      expect(queryRunner.rollbackTransaction).toHaveBeenCalled();
    });
  });
});

