import mongoose from 'mongoose';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';

describe('Database connection', () => {
  beforeAll(startTestDB);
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
