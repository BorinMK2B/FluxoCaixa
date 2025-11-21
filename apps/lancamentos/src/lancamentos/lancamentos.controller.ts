import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
} from '@nestjs/swagger';
import { LancamentosService } from './lancamentos.service';
import { CreateLancamentoDto } from './dto/create-lancamento.dto';
import { UpdateLancamentoDto } from './dto/update-lancamento.dto';
import { LancamentoResponseDto } from './dto/lancamento-response.dto';
import { Lancamento } from './entities/lancamento.entity';

@ApiTags('lancamentos')
@Controller('lancamentos')
export class LancamentosController {
  constructor(private readonly lancamentosService: LancamentosService) {}

  private toResponseDto(lancamento: Lancamento): LancamentoResponseDto {
    // Converte Date para string YYYY-MM-DD
    // Trata tanto Date quanto string (TypeORM pode retornar string para colunas tipo 'date')
    let dataFormatada: string;
    const dataValue = lancamento.data as Date | string;
    
    if (dataValue instanceof Date) {
      dataFormatada = dataValue.toISOString().split('T')[0];
    } else if (typeof dataValue === 'string') {
      // Se já é string, extrai apenas a parte da data (YYYY-MM-DD)
      // PostgreSQL retorna 'YYYY-MM-DD' ou pode retornar timestamp completo
      dataFormatada = dataValue.includes('T') 
        ? dataValue.split('T')[0] 
        : dataValue;
    } else {
      // Fallback: converte para Date primeiro
      dataFormatada = new Date(dataValue as any).toISOString().split('T')[0];
    }

    return {
      ...lancamento,
      data: dataFormatada,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Criar um novo lançamento' })
  @ApiBody({ type: CreateLancamentoDto })
  @ApiResponse({
    status: 201,
    description: 'Lançamento criado com sucesso',
    type: LancamentoResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async create(
    @Body() createLancamentoDto: CreateLancamentoDto,
  ): Promise<LancamentoResponseDto> {
    const lancamento = await this.lancamentosService.create(createLancamentoDto);
    return this.toResponseDto(lancamento);
  }

  @Get()
  @ApiOperation({ summary: 'Listar lançamentos de uma data específica' })
  @ApiQuery({
    name: 'data',
    required: true,
    description: 'Data no formato YYYY-MM-DD',
    example: '2025-01-15',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de lançamentos retornada com sucesso',
    type: [LancamentoResponseDto],
  })
  @ApiResponse({ status: 400, description: 'Parâmetro data é obrigatório' })
  async findByDate(@Query('data') data: string): Promise<LancamentoResponseDto[]> {
    if (!data) {
      throw new BadRequestException('Parâmetro "data" é obrigatório');
    }
    const lancamentos = await this.lancamentosService.findByDate(data);
    return lancamentos.map((l) => this.toResponseDto(l));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar um lançamento existente' })
  @ApiParam({
    name: 'id',
    description: 'ID do lançamento (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({ type: UpdateLancamentoDto })
  @ApiResponse({
    status: 200,
    description: 'Lançamento atualizado com sucesso',
    type: LancamentoResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Lançamento não encontrado' })
  @ApiResponse({ status: 400, description: 'Dados inválidos' })
  async update(
    @Param('id') id: string,
    @Body() updateLancamentoDto: UpdateLancamentoDto,
  ): Promise<LancamentoResponseDto> {
    const lancamento = await this.lancamentosService.update(id, updateLancamentoDto);
    return this.toResponseDto(lancamento);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Excluir um lançamento (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'ID do lançamento (UUID)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'Lançamento excluído com sucesso',
  })
  @ApiResponse({ status: 404, description: 'Lançamento não encontrado' })
  async remove(@Param('id') id: string): Promise<void> {
    return this.lancamentosService.remove(id);
  }
}

