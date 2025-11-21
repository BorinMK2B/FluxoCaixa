import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { ConsolidadoService } from './consolidado.service';
import { ConsolidadoResponseDto } from './dto/consolidado-response.dto';

@ApiTags('consolidado')
@Controller('consolidado')
export class ConsolidadoController {
  constructor(private readonly consolidadoService: ConsolidadoService) {}

  @Get()
  @ApiOperation({ summary: 'Consultar saldo consolidado de uma data específica' })
  @ApiQuery({
    name: 'data',
    required: true,
    description: 'Data no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Saldo consolidado retornado com sucesso',
    type: ConsolidadoResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Parâmetro data é obrigatório' })
  async getConsolidado(@Query('data') data: string): Promise<ConsolidadoResponseDto> {
    if (!data) {
      throw new BadRequestException('Parâmetro "data" é obrigatório');
    }
    return this.consolidadoService.getSaldoByDate(data);
  }
}

