import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Lancamento, TipoLancamento } from './entities/lancamento.entity';
import { SaldoDiario } from './entities/saldo-diario.entity';
import { CreateLancamentoDto } from './dto/create-lancamento.dto';
import { UpdateLancamentoDto } from './dto/update-lancamento.dto';

@Injectable()
export class LancamentosService {
  constructor(
    @InjectRepository(Lancamento)
    private lancamentoRepository: Repository<Lancamento>,
    @InjectRepository(SaldoDiario)
    private saldoDiarioRepository: Repository<SaldoDiario>,
    private dataSource: DataSource,
  ) {}

  async create(createLancamentoDto: CreateLancamentoDto): Promise<Lancamento> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const lancamento = this.lancamentoRepository.create({
        ...createLancamentoDto,
        data: new Date(createLancamentoDto.data),
      });

      const savedLancamento = await queryRunner.manager.save(lancamento);

      // Atualizar ou criar saldo diário
      const dataLancamento = new Date(createLancamentoDto.data);
      dataLancamento.setHours(0, 0, 0, 0);

      let saldoDiario = await queryRunner.manager.findOne(SaldoDiario, {
        where: { data: dataLancamento },
      });

      if (!saldoDiario) {
        saldoDiario = queryRunner.manager.create(SaldoDiario, {
          data: dataLancamento,
          saldo: 0,
        });
      }

      // Atualizar saldo conforme o tipo
      if (createLancamentoDto.tipo === TipoLancamento.CREDITO) {
        saldoDiario.saldo = Number(saldoDiario.saldo) + Number(createLancamentoDto.valor);
      } else {
        saldoDiario.saldo = Number(saldoDiario.saldo) - Number(createLancamentoDto.valor);
      }

      await queryRunner.manager.save(saldoDiario);

      await queryRunner.commitTransaction();
      return savedLancamento;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findByDate(data: string): Promise<Lancamento[]> {
    const dataConsulta = new Date(data);
    dataConsulta.setHours(0, 0, 0, 0);

    return this.lancamentoRepository.find({
      where: {
        data: dataConsulta,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async update(id: string, updateLancamentoDto: UpdateLancamentoDto): Promise<Lancamento> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Buscar lançamento existente
      const lancamentoExistente = await queryRunner.manager.findOne(Lancamento, {
        where: { id },
      });

      if (!lancamentoExistente) {
        throw new NotFoundException(`Lançamento com ID ${id} não encontrado`);
      }

      // Reverter saldo do lançamento antigo
      const dataAntiga = new Date(lancamentoExistente.data);
      dataAntiga.setHours(0, 0, 0, 0);

      let saldoDiarioAntigo = await queryRunner.manager.findOne(SaldoDiario, {
        where: { data: dataAntiga },
      });

      if (saldoDiarioAntigo) {
        // Reverter: se era crédito, subtrai; se era débito, soma
        if (lancamentoExistente.tipo === TipoLancamento.CREDITO) {
          saldoDiarioAntigo.saldo = Number(saldoDiarioAntigo.saldo) - Number(lancamentoExistente.valor);
        } else {
          saldoDiarioAntigo.saldo = Number(saldoDiarioAntigo.saldo) + Number(lancamentoExistente.valor);
        }
        await queryRunner.manager.save(saldoDiarioAntigo);
      }

      // Aplicar novos valores
      const novosValores: Partial<Lancamento> = {};
      if (updateLancamentoDto.data) {
        novosValores.data = new Date(updateLancamentoDto.data);
      }
      if (updateLancamentoDto.tipo) {
        novosValores.tipo = updateLancamentoDto.tipo;
      }
      if (updateLancamentoDto.valor !== undefined) {
        novosValores.valor = updateLancamentoDto.valor;
      }
      if (updateLancamentoDto.descricao !== undefined) {
        novosValores.descricao = updateLancamentoDto.descricao;
      }

      // Atualizar lançamento
      Object.assign(lancamentoExistente, novosValores);
      const lancamentoAtualizado = await queryRunner.manager.save(lancamentoExistente);

      // Calcular nova data (pode ter mudado)
      const dataNova = novosValores.data || lancamentoExistente.data;
      const dataNovaNormalizada = new Date(dataNova);
      dataNovaNormalizada.setHours(0, 0, 0, 0);

      // Aplicar novo saldo
      let saldoDiarioNovo = await queryRunner.manager.findOne(SaldoDiario, {
        where: { data: dataNovaNormalizada },
      });

      if (!saldoDiarioNovo) {
        saldoDiarioNovo = queryRunner.manager.create(SaldoDiario, {
          data: dataNovaNormalizada,
          saldo: 0,
        });
      }

      const tipoFinal = novosValores.tipo || lancamentoExistente.tipo;
      const valorFinal = novosValores.valor !== undefined ? novosValores.valor : lancamentoExistente.valor;

      if (tipoFinal === TipoLancamento.CREDITO) {
        saldoDiarioNovo.saldo = Number(saldoDiarioNovo.saldo) + Number(valorFinal);
      } else {
        saldoDiarioNovo.saldo = Number(saldoDiarioNovo.saldo) - Number(valorFinal);
      }

      await queryRunner.manager.save(saldoDiarioNovo);

      await queryRunner.commitTransaction();
      return lancamentoAtualizado;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Buscar lançamento existente
      const lancamento = await queryRunner.manager.findOne(Lancamento, {
        where: { id },
      });

      if (!lancamento) {
        throw new NotFoundException(`Lançamento com ID ${id} não encontrado`);
      }

      // Reverter saldo do lançamento
      const dataLancamento = new Date(lancamento.data);
      dataLancamento.setHours(0, 0, 0, 0);

      let saldoDiario = await queryRunner.manager.findOne(SaldoDiario, {
        where: { data: dataLancamento },
      });

      if (saldoDiario) {
        // Reverter: se era crédito, subtrai; se era débito, soma
        if (lancamento.tipo === TipoLancamento.CREDITO) {
          saldoDiario.saldo = Number(saldoDiario.saldo) - Number(lancamento.valor);
        } else {
          saldoDiario.saldo = Number(saldoDiario.saldo) + Number(lancamento.valor);
        }
        await queryRunner.manager.save(saldoDiario);
      }

      // Soft delete
      await queryRunner.manager.softDelete(Lancamento, { id });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

