import dotenv from 'dotenv';

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5001,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/prepforge_ai',
  jwtSecret: process.env.JWT_SECRET || 'prepforge_dev_jwt_secret_change_in_production_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@prepforge.ai',
  llmProvider: process.env.LLM_PROVIDER || 'openai',
  llmApiKey: process.env.LLM_API_KEY || '',
  llmModel: process.env.LLM_MODEL || 'gpt-4o-mini',
  sandboxProvider: process.env.SANDBOX_PROVIDER || 'piston',
  sandboxApiUrl: process.env.SANDBOX_API_URL || 'https://emkc.org/api/v2/piston',
  sandboxApiKey: process.env.SANDBOX_API_KEY || '',
};

export default env;
