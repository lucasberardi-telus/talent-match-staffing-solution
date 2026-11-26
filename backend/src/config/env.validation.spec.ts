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

  it.each(['abc', '0', '70000', '3.5'])('rejects PORT=%s', (port) => {
    expect(() => validateEnv({ PORT: port })).toThrow(/PORT/);
  });

  it('rejects a FRONTEND_URL that is not a URL', () => {
    expect(() => validateEnv({ FRONTEND_URL: 'not a url' })).toThrow(
      /FRONTEND_URL/,
    );
  });
});
