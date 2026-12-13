import { Types } from 'mongoose';
import { Movie } from '../../src/models/Movie';
import { startTestDB, stopTestDB, clearTestDB } from '../helpers/db';
import { movieInput } from '../helpers/movies';

describe('Movie model', () => {
  beforeAll(startTestDB, 120_000);
  afterEach(clearTestDB);
  afterAll(stopTestDB);

  const createdBy = new Types.ObjectId();

  it('saves a valid movie with rating defaults', async () => {
    const movie = await Movie.create({ ...movieInput(), createdBy });
    expect(movie.averageRating).toBe(0);
    expect(movie.reviewCount).toBe(0);
    expect(movie.createdBy.toString()).toBe(createdBy.toString());
  });

  it('requires createdBy and the main fields', async () => {
    await expect(Movie.create({})).rejects.toThrow(/title|releaseYear|director|createdBy/);
  });

  it('rejects a duplicate title + releaseYear', async () => {
    await Movie.init();
    await Movie.create({ ...movieInput(), createdBy });
    await expect(Movie.create({ ...movieInput(), createdBy })).rejects.toMatchObject({
      code: 11000,
    });
  });

  it('allows the same title in a different year', async () => {
    await Movie.create({ ...movieInput(), createdBy });
    await expect(
      Movie.create({ ...movieInput({ releaseYear: 2020 }), createdBy }),
    ).resolves.toBeDefined();
  });

  it('serializes with id and without _id / __v', async () => {
    const movie = await Movie.create({ ...movieInput(), createdBy });
    const json = JSON.parse(JSON.stringify(movie));
    expect(json.id).toBe(movie.id);
    expect(json).not.toHaveProperty('_id');
    expect(json).not.toHaveProperty('__v');
  });
});
