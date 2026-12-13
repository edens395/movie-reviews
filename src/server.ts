import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';

async function start() {
  await connectDB(env.mongoUri);
  console.log('Connected to MongoDB');
  app.listen(env.port, () => console.log(`Server listening on http://localhost:${env.port}`));
}

start().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
