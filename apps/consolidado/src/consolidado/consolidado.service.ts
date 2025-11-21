import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SaldoDiario } from './entities/saldo-diario.entity';
import { ConsolidadoResponseDto } from './dto/consolidado-response.dto';

@Injectable()
export class ConsolidadoService {
  constructor(
    @InjectRepository(SaldoDiario)
    private saldoDiarioRepository: Repository<SaldoDiario>,
  ) {}

  async getSaldoByDate(data: string): Promise<ConsolidadoResponseDto> {
    const dataConsulta = new Date(data);
    dataConsulta.setHours(0, 0, 0, 0);

    const saldoDiario = await this.saldoDiarioRepository.findOne({
      where: { data: dataConsulta },
    });

    return {
      data,
      saldo: saldoDiario ? Number(saldoDiario.saldo) : 0,
    };
  }
}

