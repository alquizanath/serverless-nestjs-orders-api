import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap/configure-app';

const DEFAULT_PORT = 3000;

const bootstrap = async (): Promise<void> => {
  const app = await NestFactory.create(AppModule);

  configureApp(app);

  const port = Number(process.env.PORT) || DEFAULT_PORT;

  await app.listen(port);

  console.log(`NestJS app is running on http://localhost:${port}`);
};

void bootstrap();
