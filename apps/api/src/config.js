import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 4000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'development-only-secret-change-me-now',
  isProduction: process.env.NODE_ENV === 'production',
};

if (config.isProduction && config.jwtSecret.includes('development-only')) {
  throw new Error('JWT_SECRET must be configured in production');
}
