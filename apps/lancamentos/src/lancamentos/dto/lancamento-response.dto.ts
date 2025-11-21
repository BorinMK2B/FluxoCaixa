import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoLancamento } from '../entities/lancamento.entity';

export class LancamentoResponseDto {
  @ApiProperty({
    description: 'ID único do lançamento (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Data do lançamento no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  data: string;

  @ApiProperty({
    description: 'Tipo do lançamento',
    enum: TipoLancamento,
    example: TipoLancamento.CREDITO,
  })
  tipo: TipoLancamento;

  @ApiProperty({
    description: 'Valor do lançamento',
    example: 1000.50,
  })
  valor: number;

  @ApiPropertyOptional({
    description: 'Descrição do lançamento',
    example: 'Venda de produtos',
  })
  descricao?: string;

  @ApiProperty({
    description: 'Data de criação do lançamento',
    example: '2025-01-15T10:30:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização do lançamento',
    example: '2025-01-15T10:30:00.000Z',
  })
  updatedAt: Date;
}

