import axios from 'axios';
import { getErrorMessage } from '@/services/api';

describe('getErrorMessage', () => {
  it('does not leak stack traces or internals', () => {
    const error = {
      isAxiosError: true,
      response: {
        status: 500,
        data: { message: 'Error: secret at Server.fail (/app/server.js:12)' },
      },
      config: { url: '/api/products' },
    };
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    expect(getErrorMessage(error)).toBe(
      'The service is temporarily unavailable. Try again shortly.',
    );
  });

  it('keeps login failures distinct from session expiry', () => {
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    const error = {
      isAxiosError: true,
      response: { status: 401, data: { message: 'Invalid email or password' } },
      config: { url: '/api/auth/login' },
    };
    expect(getErrorMessage(error)).toBe('Invalid email or password');
  });
});
