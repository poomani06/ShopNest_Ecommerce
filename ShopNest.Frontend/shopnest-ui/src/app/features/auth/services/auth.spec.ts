import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import { AuthService } from './auth';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initially have no logged-in user', () => {
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });

  it('should save token and user after login', () => {
    const mockResponse = {
      token: 'test-jwt-token',
      expiresAt: '2026-12-10T00:00:00',
      user: {
        userId: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'Customer'
      }
    };

    service.login({
      email: 'test@example.com',
      password: 'Password123'
    }).subscribe();

    const request = httpMock.expectOne(
      'http://localhost:5052/api/auth/login'
    );

    expect(request.request.method).toBe('POST');

    request.flush(mockResponse);

    expect(localStorage.getItem('token')).toBe('test-jwt-token');
    expect(service.currentUser()?.email).toBe('test@example.com');
    expect(service.isLoggedIn()).toBe(true);
  });

  it('should clear session on logout', () => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({
      userId: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'Customer'
    }));

    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBe(false);
  });
});