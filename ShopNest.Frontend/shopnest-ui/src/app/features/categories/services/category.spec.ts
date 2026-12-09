import { Category } from '../models/category.model';

describe('Category', () => {
  it('should be defined as a type', () => {
    const category = {} as Category;
    expect(category).toBeDefined();
  });
});
