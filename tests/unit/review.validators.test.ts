import { createReviewBody, updateReviewBody } from '../../src/validators/review';

describe('review validators', () => {
  it('accepts a rating from 1 to 10 with text', () => {
    expect(createReviewBody.safeParse({ rating: 1, text: 'Bad' }).success).toBe(true);
    expect(createReviewBody.safeParse({ rating: 10, text: 'Great' }).success).toBe(true);
  });

  it.each([0, 11, 7.5, '8'])('rejects rating %p', (rating) => {
    expect(createReviewBody.safeParse({ rating, text: 'x' }).success).toBe(false);
  });

  it('requires rating and text', () => {
    const r = createReviewBody.safeParse({});
    expect(r.error!.issues.map((i) => i.path[0]).sort()).toEqual(['rating', 'text']);
  });

  it('does not let the client set movie or createdBy', () => {
    const r = createReviewBody.parse({ rating: 5, text: 'ok', movie: 'x', createdBy: 'y' });
    expect(r).toEqual({ rating: 5, text: 'ok' });
  });

  it('update allows partial bodies but not an empty one', () => {
    expect(updateReviewBody.safeParse({ rating: 3 }).success).toBe(true);
    expect(updateReviewBody.safeParse({}).success).toBe(false);
  });
});
