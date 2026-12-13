import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  TokenPayload,
} from '../../src/utils/jwt';

const payload: TokenPayload = {
  userId: 'user-123',
  email: 'user@example.com',
  role: 'PRODUCER',
};

describe('JWT utilities', () => {
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalRefreshSecret = process.env.JWT_REFRESH_SECRET;

  beforeEach(() => {
    process.env.JWT_SECRET = 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  afterAll(() => {
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }

    if (originalRefreshSecret === undefined) {
      delete process.env.JWT_REFRESH_SECRET;
    } else {
      process.env.JWT_REFRESH_SECRET = originalRefreshSecret;
    }
  });

  it('signs and verifies access and refresh tokens with configured secrets', () => {
    expect(verifyAccessToken(generateAccessToken(payload))).toMatchObject(payload);
    expect(verifyRefreshToken(generateRefreshToken(payload))).toMatchObject(payload);
  });

  it('does not fall back when the access secret is missing', () => {
    delete process.env.JWT_SECRET;

    expect(() => generateAccessToken(payload)).toThrow('JWT_SECRET is required');
  });

  it('does not fall back when the refresh secret is missing', () => {
    delete process.env.JWT_REFRESH_SECRET;

    expect(() => generateRefreshToken(payload)).toThrow('JWT_REFRESH_SECRET is required');
  });
});
