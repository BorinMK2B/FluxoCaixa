import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConsolidadoService } from './consolidado.service';
import { ConsolidadoController } from './consolidado.controller';
import { SaldoDiario } from './entities/saldo-diario.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SaldoDiario])],
  controllers: [ConsolidadoController],
  providers: [ConsolidadoService],
})
export class ConsolidadoModule {}

