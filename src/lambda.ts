import { NestFactory } from '@nestjs/core';
import serverlessExpress from '@codegenie/serverless-express';
import type { Callback, Context, Handler } from 'aws-lambda';
import { AppModule } from './app.module';
import { configureApp } from './bootstrap/configure-app';

let cachedServer: Handler | undefined;

const bootstrapServer = async (): Promise<Handler> => {
  const app = await NestFactory.create(AppModule);

  configureApp(app);

  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();

  return serverlessExpress({
    app: expressApp,
  });
};

export const handler: Handler = async (
  event: unknown,
  context: Context,
  callback: Callback,
) => {
  cachedServer = cachedServer ?? (await bootstrapServer());

  return cachedServer(event, context, callback);
};
