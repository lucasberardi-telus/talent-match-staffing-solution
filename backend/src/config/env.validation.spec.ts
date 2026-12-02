import { validateEnv } from './env.validation';

describe('validateEnv', () => {
  it('applies defaults when values are missing', () => {
    expect(validateEnv({})).toEqual({
      PORT: 3001,
      FRONTEND_URL: 'http://localhost:3000',
    });
  });

  it('reads PORT and FRONTEND_URL from the environment', () => {
    expect(
      validateEnv({ PORT: '4000', FRONTEND_URL: 'https://app.example.com' }),
    ).toEqual({ PORT: 4000, FRONTEND_URL: 'https://app.example.com' });
  });

  it('keeps other variables', () => {
    expect(validateEnv({ OTHER: 'x' })).toMatchObject({ OTHER: 'x' });
  });

  it.each(['abc', '0', '70000', '3.5', '0x10', '1e3', ' 3000', '+3000'])(
    'rejects PORT=%s',
    (port) => {
      expect(() => validateEnv({ PORT: port })).toThrow(/PORT/);
    },
  );

  it.each([
    'not a url',
    'ftp://app.example.com',
    'file:///tmp/x',
    'http://localhost:3000/app',
    'http://localhost:3000/?x=1',
    'http://localhost:3000/#x',
    'http://user:pw@localhost:3000',
  ])('rejects FRONTEND_URL=%s', (url) => {
    expect(() => validateEnv({ FRONTEND_URL: url })).toThrow(/FRONTEND_URL/);
  });

  it.each([
    ['http://localhost:3000/', 'http://localhost:3000'],
    ['HTTPS://App.Example.com:443/', 'https://app.example.com'],
  ])('normalizes FRONTEND_URL=%s to its origin', (url, origin) => {
    expect(validateEnv({ FRONTEND_URL: url }).FRONTEND_URL).toBe(origin);
  });
});
