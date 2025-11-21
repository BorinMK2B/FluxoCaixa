import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Configuração do Swagger
  const config = new DocumentBuilder()
    .setTitle('API de Lançamentos - Fluxo de Caixa')
    .setDescription('API para gerenciamento de lançamentos financeiros (créditos e débitos)')
    .setVersion('1.0')
    .addTag('lancamentos', 'Operações relacionadas a lançamentos financeiros')
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('doc', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Serviço de Lançamentos rodando na porta ${port}`);
  console.log(`📚 Documentação Swagger disponível em http://localhost:${port}/doc`);
}
bootstrap();

