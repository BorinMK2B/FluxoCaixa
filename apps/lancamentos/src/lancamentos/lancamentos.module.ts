import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LancamentosService } from './lancamentos.service';
import { LancamentosController } from './lancamentos.controller';
import { Lancamento } from './entities/lancamento.entity';
import { SaldoDiario } from './entities/saldo-diario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Lancamento, SaldoDiario])],
  controllers: [LancamentosController],
  providers: [LancamentosService],
  exports: [LancamentosService],
})
export class LancamentosModule {}

