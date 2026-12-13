import { escapeRegex } from '../../src/utils/escapeRegex';

describe('escapeRegex', () => {
  it('escapes regex special characters', () => {
    const input = 'a.b*c?(d)[e]{f}+g^h$i|j\\k';
    expect(new RegExp(escapeRegex(input)).test(input)).toBe(true);
    expect(new RegExp(`^${escapeRegex('a.c')}$`).test('abc')).toBe(false);
  });
});
