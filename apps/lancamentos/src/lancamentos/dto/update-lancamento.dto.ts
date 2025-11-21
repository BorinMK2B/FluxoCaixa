import { IsEnum, IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { TipoLancamento } from '../entities/lancamento.entity';

export class UpdateLancamentoDto {
  @ApiPropertyOptional({
    description: 'Data do lançamento no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  @IsOptional()
  @IsDateString()
  data?: string;

  @ApiPropertyOptional({
    description: 'Tipo do lançamento',
    enum: TipoLancamento,
    example: TipoLancamento.CREDITO,
  })
  @IsOptional()
  @IsEnum(TipoLancamento)
  tipo?: TipoLancamento;

  @ApiPropertyOptional({
    description: 'Valor do lançamento (deve ser maior que zero)',
    example: 1500.00,
    minimum: 0.01,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.01, { message: 'O valor deve ser maior que zero' })
  valor?: number;

  @ApiPropertyOptional({
    description: 'Descrição opcional do lançamento',
    example: 'Valor atualizado',
  })
  @IsOptional()
  @IsString()
  descricao?: string;
}

