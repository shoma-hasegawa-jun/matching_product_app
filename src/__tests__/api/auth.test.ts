import { describe, it, expect, beforeEach, vi } from 'vitest';
import { auth } from '@/lib/auth';

describe('Auth API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle successful login', async () => {
    const mockResponse = { token: 'test-token', user: { id: 1, email: 'test@example.com' } };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    const result = await auth.login('test@example.com', 'password123');
    expect(result).toEqual(mockResponse);
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' }),
    });
  });

  it('should handle login failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ message: 'Invalid credentials' }),
    });

    await expect(auth.login('test@example.com', 'wrong-password')).rejects.toThrow('Invalid credentials');
  });

  it('should handle network errors', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    await expect(auth.login('test@example.com', 'password123')).rejects.toThrow('Network error');
  });
}); 