import dotenv from 'dotenv';

dotenv.config({ quiet: true });

/** Builds the app config from environment variables. Throws if a required one is missing. */
export function readEnv(vars: NodeJS.ProcessEnv) {
  if (!vars.JWT_SECRET) {
    throw new Error('Missing required environment variable JWT_SECRET (see .env.example)');
  }
  return {
    nodeEnv: vars.NODE_ENV ?? 'development',
    port: Number(vars.PORT ?? 3000),
    mongoUri: vars.MONGO_URI ?? 'mongodb://127.0.0.1:27017/movie-reviews',
    jwtSecret: vars.JWT_SECRET,
    jwtExpiresIn: vars.JWT_EXPIRES_IN ?? '1d',
  };
}

export const env = readEnv(process.env);
