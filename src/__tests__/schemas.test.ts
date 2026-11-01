import { MovieSchema, PlansResponseSchema } from '../api/schemas';
import { SEED_MOVIES } from '../../server/src/data/seed';
import { PLANS } from '../../server/src/routes/billing';

describe('Zod Schema Validation against Seed Data', () => {
  it('validates all 24+ seed movies against MovieSchema', () => {
    expect(SEED_MOVIES.length).toBeGreaterThanOrEqual(24);
    for (const movie of SEED_MOVIES) {
      const parsed = MovieSchema.safeParse(movie);
      if (!parsed.success) {
        console.error('Validation failed for movie:', movie.id, parsed.error);
      }
      expect(parsed.success).toBe(true);
    }
  });

  it('validates billing plans against PlansResponseSchema', () => {
    const parsed = PlansResponseSchema.safeParse({ plans: PLANS });
    expect(parsed.success).toBe(true);
  });
});

