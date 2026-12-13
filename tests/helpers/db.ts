import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../../src/config/db';

let mongod: MongoMemoryServer | undefined;

/** Starts an in-memory MongoDB and connects Mongoose to it. */
export async function startTestDB(): Promise<void> {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
}

/** Removes all documents from all collections (use in afterEach). */
export async function clearTestDB(): Promise<void> {
  const collections = await mongoose.connection.db?.collections();
  await Promise.all((collections ?? []).map((c) => c.deleteMany({})));
}

export async function stopTestDB(): Promise<void> {
  await disconnectDB();
  await mongod?.stop();
}
