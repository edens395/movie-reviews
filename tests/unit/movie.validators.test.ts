import { createMovieBody, updateMovieBody, movieQuery } from '../../src/validators/movie';
import { movieInput } from '../helpers/movies';

describe('movie validators', () => {
  it('accepts a valid movie', () => {
    expect(createMovieBody.safeParse(movieInput()).success).toBe(true);
  });

  it('requires title, releaseYear, genres and director', () => {
    const r = createMovieBody.safeParse({});
    expect(r.success).toBe(false);
    const paths = r.error!.issues.map((i) => i.path[0]).sort();
    expect(paths).toEqual(['director', 'genres', 'releaseYear', 'title']);
  });

  it.each([1800, 2.5, 3000])('rejects releaseYear %p', (releaseYear) => {
    expect(createMovieBody.safeParse(movieInput({ releaseYear })).success).toBe(false);
  });

  it('rejects an empty genres list', () => {
    expect(createMovieBody.safeParse(movieInput({ genres: [] })).success).toBe(false);
  });

  it('does not allow the client to set createdBy or rating fields', () => {
    const r = createMovieBody.parse({
      ...movieInput(),
      createdBy: 'x',
      averageRating: 10,
      reviewCount: 99,
    });
    expect(r).not.toHaveProperty('createdBy');
    expect(r).not.toHaveProperty('averageRating');
    expect(r).not.toHaveProperty('reviewCount');
  });

  it('update allows partial bodies but not an empty one', () => {
    expect(updateMovieBody.safeParse({ title: 'New' }).success).toBe(true);
    expect(updateMovieBody.safeParse({}).success).toBe(false);
  });

  it('parses query filters with defaults', () => {
    expect(movieQuery.parse({ yearFrom: '2000', page: '2' })).toEqual({
      yearFrom: 2000,
      page: 2,
      limit: 20,
      sort: '-createdAt',
    });
  });

  it('rejects an unknown sort field and yearFrom > yearTo', () => {
    expect(movieQuery.safeParse({ sort: 'password' }).success).toBe(false);
    expect(movieQuery.safeParse({ yearFrom: '2010', yearTo: '2000' }).success).toBe(false);
  });
});
