import mongoose from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';

describe('Database connection', () => {
  // first run may download the MongoDB binary, so allow extra time
  beforeAll(startTestDB, 120_000);
  afterAll(stopTestDB);

  it('connects to MongoDB', () => {
    expect(mongoose.connection.readyState).toBe(1);
  });

  it('clearTestDB empties collections', async () => {
    const Thing = mongoose.model('Thing', new mongoose.Schema({ name: String }));
    await Thing.create({ name: 'a' });
    await clearTestDB();
    expect(await Thing.countDocuments()).toBe(0);
  });
});
