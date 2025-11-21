import { ApiProperty } from '@nestjs/swagger';

export class ConsolidadoResponseDto {
  @ApiProperty({
    description: 'Data do saldo consolidado no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  data: string;

  @ApiProperty({
    description: 'Saldo consolidado do dia',
    example: 750.50,
  })
  saldo: number;
}

