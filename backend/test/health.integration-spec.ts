import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

// Pinned so the test does not depend on .env or the shell.
const FRONTEND_URL = 'http://localhost:3000';

describe('GET /health (integration)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ConfigService)
      .useValue(new ConfigService({ PORT: 3001, FRONTEND_URL }))
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns {status:"ok"}', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('allows CORS from the frontend origin', () => {
    return request(app.getHttpServer())
      .get('/health')
      .set('Origin', FRONTEND_URL)
      .expect('Access-Control-Allow-Origin', FRONTEND_URL);
  });

  it('does not echo back other origins', async () => {
    const res = await request(app.getHttpServer())
      .get('/health')
      .set('Origin', 'http://other.example.com');
    expect(res.headers['access-control-allow-origin']).toBe(FRONTEND_URL);
  });
});
