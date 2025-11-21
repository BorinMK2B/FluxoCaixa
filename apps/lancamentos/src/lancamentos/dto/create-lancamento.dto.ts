import { IsEnum, IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoLancamento } from '../entities/lancamento.entity';

export class CreateLancamentoDto {
  @ApiProperty({
    description: 'Data do lançamento no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  @IsDateString()
  data: string;

  @ApiProperty({
    description: 'Tipo do lançamento',
    enum: TipoLancamento,
    example: TipoLancamento.CREDITO,
  })
  @IsEnum(TipoLancamento)
  tipo: TipoLancamento;

  @ApiProperty({
    description: 'Valor do lançamento (deve ser maior que zero)',
    example: 1000.50,
    minimum: 0.01,
  })
  @IsNumber()
  @Min(0.01, { message: 'O valor deve ser maior que zero' })
  valor: number;

  @ApiPropertyOptional({
    description: 'Descrição opcional do lançamento',
    example: 'Venda de produtos',
  })
  @IsOptional()
  @IsString()
  descricao?: string;
}

