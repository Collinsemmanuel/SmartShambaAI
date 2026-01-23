import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi } from '@/lib/api/auth';
import type { User, LoginResponse } from '@/lib/api/auth';

// Mock the auth API
vi.mock('@/lib/api/auth', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    getProfile: vi.fn(),
  },
}));

const mockAuthApi = authApi as {
  login: ReturnType<typeof vi.fn>;
  register: ReturnType<typeof vi.fn>;
  logout: ReturnType<typeof vi.fn>;
  getProfile: ReturnType<typeof vi.fn>;
};

const mockUser: User = {
  id: 'user-123',
  email: 'test@example.com',
  first_name: 'John',
  last_name: 'Doe',
  phone_number: '+254700000000',
  role: 'farmer',
  created_at: '2025-01-23T00:00:00Z',
};

const mockLoginResponse: LoginResponse = {
  user: mockUser,
  token: 'mock-token-123',
};

describe('useAuthStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = useAuthStore.getState();

      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('login', () => {
    it('should set loading state during login', async () => {
      mockAuthApi.login.mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve(mockLoginResponse), 10);
          })
      );

      const loginPromise = useAuthStore.getState().login('test@example.com', 'password');

      // Check loading state is set
      expect(useAuthStore.getState().isLoading).toBe(true);

      await loginPromise;
    });

    it('should set user and token on successful login', async () => {
      mockAuthApi.login.mockResolvedValue(mockLoginResponse);

      await useAuthStore.getState().login('test@example.com', 'password');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('mock-token-123');
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('should call authApi.login with correct credentials', async () => {
      mockAuthApi.login.mockResolvedValue(mockLoginResponse);

      await useAuthStore.getState().login('test@example.com', 'password123');

      expect(mockAuthApi.login).toHaveBeenCalledWith('test@example.com', 'password123');
    });

    it('should reset loading state and throw on login failure', async () => {
      const error = new Error('Invalid credentials');
      mockAuthApi.login.mockRejectedValue(error);

      await expect(
        useAuthStore.getState().login('test@example.com', 'wrong-password')
      ).rejects.toThrow('Invalid credentials');

      const state = useAuthStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });
  });

  describe('register', () => {
    const registerData = {
      email: 'new@example.com',
      password: 'password123',
      name: 'Jane Doe',
      phone: '+254711111111',
    };

    it('should set loading state during registration', async () => {
      mockAuthApi.register.mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve(mockLoginResponse), 10);
          })
      );

      const registerPromise = useAuthStore.getState().register(registerData);

      expect(useAuthStore.getState().isLoading).toBe(true);

      await registerPromise;
    });

    it('should set user and token on successful registration', async () => {
      mockAuthApi.register.mockResolvedValue(mockLoginResponse);

      await useAuthStore.getState().register(registerData);

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('mock-token-123');
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('should call authApi.register with correct data', async () => {
      mockAuthApi.register.mockResolvedValue(mockLoginResponse);

      await useAuthStore.getState().register(registerData);

      expect(mockAuthApi.register).toHaveBeenCalledWith(registerData);
    });

    it('should reset loading state and throw on registration failure', async () => {
      const error = new Error('Email already exists');
      mockAuthApi.register.mockRejectedValue(error);

      await expect(useAuthStore.getState().register(registerData)).rejects.toThrow(
        'Email already exists'
      );

      const state = useAuthStore.getState();
      expect(state.isLoading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('logout', () => {
    beforeEach(() => {
      // Set authenticated state before logout tests
      useAuthStore.setState({
        user: mockUser,
        token: 'mock-token-123',
        isAuthenticated: true,
        isLoading: false,
      });
    });

    it('should clear user and token on logout', async () => {
      mockAuthApi.logout.mockResolvedValue({ message: 'Logged out' });

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should call authApi.logout with token', async () => {
      mockAuthApi.logout.mockResolvedValue({ message: 'Logged out' });

      await useAuthStore.getState().logout();

      expect(mockAuthApi.logout).toHaveBeenCalledWith('mock-token-123');
    });

    it('should clear state even if logout API fails', async () => {
      mockAuthApi.logout.mockRejectedValue(new Error('Network error'));

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should not call API if no token exists', async () => {
      useAuthStore.setState({ token: null });

      await useAuthStore.getState().logout();

      expect(mockAuthApi.logout).not.toHaveBeenCalled();
    });
  });

  describe('setUser', () => {
    it('should update the user', () => {
      useAuthStore.getState().setUser(mockUser);

      expect(useAuthStore.getState().user).toEqual(mockUser);
    });

    it('should only update user, not other fields', () => {
      useAuthStore.setState({ token: 'existing-token', isAuthenticated: false });

      useAuthStore.getState().setUser(mockUser);

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('existing-token');
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('setAuth', () => {
    it('should set user, token, and isAuthenticated', () => {
      useAuthStore.getState().setAuth(mockUser, 'new-token');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.token).toBe('new-token');
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe('checkAuth', () => {
    it('should set isAuthenticated to false if no token exists', async () => {
      useAuthStore.setState({ token: null });

      await useAuthStore.getState().checkAuth();

      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(mockAuthApi.getProfile).not.toHaveBeenCalled();
    });

    it('should verify token and update user on success', async () => {
      useAuthStore.setState({ token: 'valid-token' });
      mockAuthApi.getProfile.mockResolvedValue(mockUser);

      await useAuthStore.getState().checkAuth();

      expect(mockAuthApi.getProfile).toHaveBeenCalledWith('valid-token');
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
    });

    it('should clear auth state if token is invalid', async () => {
      useAuthStore.setState({
        token: 'invalid-token',
        user: mockUser,
        isAuthenticated: true,
      });
      mockAuthApi.getProfile.mockRejectedValue(new Error('Unauthorized'));

      await useAuthStore.getState().checkAuth();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });
});
