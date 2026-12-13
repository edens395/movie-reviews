import { calculateRating } from '../../src/services/rating.service';

describe('calculateRating', () => {
  it('returns 0 and 0 when there are no reviews', () => {
    expect(calculateRating([])).toEqual({ averageRating: 0, reviewCount: 0 });
  });

  it('returns the average and the number of reviews', () => {
    expect(calculateRating([8, 6, 10])).toEqual({ averageRating: 8, reviewCount: 3 });
  });

  it('rounds the average to one decimal place', () => {
    expect(calculateRating([7, 8, 8])).toEqual({ averageRating: 7.7, reviewCount: 3 });
  });
});
