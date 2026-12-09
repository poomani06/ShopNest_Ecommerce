import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Unauthorized } from './unauthorized';

describe('Unauthorized', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Unauthorized],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Unauthorized);
    expect(fixture.componentInstance).toBeTruthy();
  });
});