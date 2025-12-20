import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Request, Response } from 'express';
import UserController from '../UserController.js';

// Mock dependencies
jest.mock('../../services/UserService.js', () => ({
  __esModule: true,
  default: {
    findByUsername: jest.fn(),
    findByEmail: jest.fn(),
    findByUsernameWithPassword: jest.fn(),
    findByEmailWithPassword: jest.fn(),
    findById: jest.fn(),
    findByIdWithPassword: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateRefreshToken: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('../../services/AuthService.js', () => ({
  __esModule: true,
  default: {
    hashPassword: jest.fn(),
    comparePassword: jest.fn(),
    generateTokenPair: jest.fn(),
    generateAccessToken: jest.fn(),
    generateRefreshToken: jest.fn(),
    verifyAccessToken: jest.fn(),
    verifyRefreshToken: jest.fn(),
    extractTokenFromHeader: jest.fn(),
  },
}));

import UserService from '../../services/UserService.js';
import AuthService from '../../services/AuthService.js';

// Access the mocked functions directly
const mockUserService = UserService as any;
const mockAuthService = AuthService as any;

// Ensure all methods are jest mocks
beforeEach(() => {
  // Reset all mocks
  Object.keys(mockUserService).forEach(key => {
    if (typeof mockUserService[key] === 'function') {
      (mockUserService[key] as any).mockClear?.();
    }
  });
  Object.keys(mockAuthService).forEach(key => {
    if (typeof mockAuthService[key] === 'function') {
      (mockAuthService[key] as any).mockClear?.();
    }
  });
});

describe('UserController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson, send: jest.fn() });
    
    mockResponse = {
      status: mockStatus as any,
      json: mockJson as any,
      send: jest.fn() as any,
    };

    jest.clearAllMocks();
    
    // Ensure mocks are properly set up
    if (!mockUserService.findByUsername?.mockResolvedValue) {
      mockUserService.findByUsername = jest.fn();
      mockUserService.findByEmail = jest.fn();
      mockUserService.findByUsernameWithPassword = jest.fn();
      mockUserService.findByEmailWithPassword = jest.fn();
      mockUserService.findById = jest.fn();
      mockUserService.findByIdWithPassword = jest.fn();
      mockUserService.findAll = jest.fn();
      mockUserService.create = jest.fn();
      mockUserService.update = jest.fn();
      mockUserService.updateRefreshToken = jest.fn();
      mockUserService.delete = jest.fn();
    }
    if (!mockAuthService.generateTokenPair?.mockReturnValue) {
      mockAuthService.hashPassword = jest.fn();
      mockAuthService.comparePassword = jest.fn();
      mockAuthService.generateTokenPair = jest.fn();
      mockAuthService.verifyRefreshToken = jest.fn();
    }
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'hashedpassword',
        save: jest.fn(),
      };

      mockRequest = {
        body: {
          username: 'testuser',
          email: 'test@example.com',
          fullName: 'Test User',
          password: 'password123',
        },
      };

      (mockUserService.findByUsername as any).mockResolvedValue(null as any);
      (mockUserService.findByEmail as any).mockResolvedValue(null as any);
      (mockUserService.create as any).mockResolvedValue(mockUser as any);
      (mockAuthService.generateTokenPair as any).mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
      (mockUserService.updateRefreshToken as any).mockResolvedValue(mockUser as any);

      await UserController.register(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.findByUsername as any).toHaveBeenCalledWith('testuser');
      expect(mockUserService.create as any).toHaveBeenCalled();
      expect(mockAuthService.generateTokenPair as any).toHaveBeenCalled();
      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          username: 'testuser',
          email: 'test@example.com',
          accessToken: 'access-token',
          refreshToken: 'refresh-token',
        })
      );
    });

    it('should return 400 if required fields are missing', async () => {
      mockRequest = {
        body: {
          username: 'testuser',
          // missing email, fullName, password
        },
      };

      await UserController.register(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Missing required fields: username, email, fullName, password',
      });
    });

    it('should return 400 if password is too short', async () => {
      mockRequest = {
        body: {
          username: 'testuser',
          email: 'test@example.com',
          fullName: 'Test User',
          password: '12345', // less than 6 characters
        },
      };

      await UserController.register(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Password must be at least 6 characters long',
      });
    });

    it('should return 409 if username already exists', async () => {
      const existingUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
      };

      mockRequest = {
        body: {
          username: 'testuser',
          email: 'test@example.com',
          fullName: 'Test User',
          password: 'password123',
        },
      };

      (mockUserService.findByUsername as any).mockResolvedValue(existingUser as any);

      await UserController.register(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(409);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Username or email already exists',
      });
    });
  });

  describe('login', () => {
    it('should login user with username successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'hashedpassword',
      };

      mockRequest = {
        body: {
          username: 'testuser',
          password: 'password123',
        },
      };

      (mockUserService.findByUsernameWithPassword as any).mockResolvedValue(mockUser as any);
      (mockAuthService.comparePassword as any).mockResolvedValue(true);
      (mockAuthService.generateTokenPair as any).mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
      (mockUserService.updateRefreshToken as any).mockResolvedValue(mockUser as any);

      await UserController.login(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.findByUsernameWithPassword as any).toHaveBeenCalledWith('testuser');
      expect(mockAuthService.comparePassword as any).toHaveBeenCalledWith('password123', 'hashedpassword');
      expect(mockJson).toHaveBeenCalledWith(
        expect.objectContaining({
          username: 'testuser',
          accessToken: 'access-token',
        })
      );
    });

    it('should login user with email successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'hashedpassword',
      };

      mockRequest = {
        body: {
          email: 'test@example.com',
          password: 'password123',
        },
      };

      (mockUserService.findByEmailWithPassword as any).mockResolvedValue(mockUser as any);
      (mockAuthService.comparePassword as any).mockResolvedValue(true);
      (mockAuthService.generateTokenPair as any).mockReturnValue({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      });
      (mockUserService.updateRefreshToken as any).mockResolvedValue(mockUser as any);

      await UserController.login(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.findByEmailWithPassword as any).toHaveBeenCalledWith('test@example.com');
      expect(mockJson).toHaveBeenCalled();
    });

    it('should return 401 for invalid credentials', async () => {
      mockRequest = {
        body: {
          username: 'testuser',
          password: 'wrongpassword',
        },
      };

      (mockUserService.findByUsernameWithPassword as any).mockResolvedValue(null as any);

      await UserController.login(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Invalid credentials',
      });
    });

    it('should return 401 for wrong password', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        password: 'hashedpassword',
      };

      mockRequest = {
        body: {
          username: 'testuser',
          password: 'wrongpassword',
        },
      };

      (mockUserService.findByUsernameWithPassword as any).mockResolvedValue(mockUser as any);
      (mockAuthService.comparePassword as any).mockResolvedValue(false);

      await UserController.login(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Invalid credentials',
      });
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      mockRequest = {
        user: {
          userId: '507f1f77bcf86cd799439011',
          username: 'testuser',
          email: 'test@example.com',
        },
      } as any;

      (mockUserService.updateRefreshToken as any).mockResolvedValue(null as any);

      await UserController.logout(mockRequest as any, mockResponse as Response);

      expect(mockUserService.updateRefreshToken as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011', null);
      expect(mockStatus).toHaveBeenCalledWith(200);
      expect(mockJson).toHaveBeenCalledWith({
        message: 'Logged out successfully',
      });
    });

    it('should return 401 if not authenticated', async () => {
      mockRequest = {};

      await UserController.logout(mockRequest as any, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Not authenticated',
      });
    });
  });

  describe('refreshToken', () => {
    it('should refresh tokens successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        refreshToken: 'old-refresh-token',
      };

      mockRequest = {
        body: {
          refreshToken: 'old-refresh-token',
        },
      };

      (mockAuthService.verifyRefreshToken as any).mockReturnValue({
        userId: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
      });
      (mockUserService.findByIdWithPassword as any).mockResolvedValue(mockUser as any);
      (mockAuthService.generateTokenPair as any).mockReturnValue({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
      (mockUserService.updateRefreshToken as any).mockResolvedValue(mockUser as any);

      await UserController.refreshToken(mockRequest as Request, mockResponse as Response);

      expect(mockAuthService.verifyRefreshToken as any).toHaveBeenCalledWith('old-refresh-token');
      expect(mockJson).toHaveBeenCalledWith({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
    });

    it('should return 400 if refresh token is missing', async () => {
      mockRequest = {
        body: {},
      };

      await UserController.refreshToken(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Refresh token is required',
      });
    });

    it('should return 401 for invalid refresh token', async () => {
      mockRequest = {
        body: {
          refreshToken: 'invalid-token',
        },
      };

      (mockAuthService.verifyRefreshToken as any).mockReturnValue(null);

      await UserController.refreshToken(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(401);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Invalid or expired refresh token',
      });
    });
  });

  describe('getUsers', () => {
    it('should get all users', async () => {
      const mockUsers = [
        { _id: '1', username: 'user1', email: 'user1@example.com', fullName: 'User 1' },
        { _id: '2', username: 'user2', email: 'user2@example.com', fullName: 'User 2' },
      ];

      mockRequest = {
        query: {},
      };

      (mockUserService.findAll as any).mockResolvedValue(mockUsers as any);

      await UserController.getUsers(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.findAll as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(mockUsers);
    });

    it('should filter users by username', async () => {
      const mockUser = { _id: '1', username: 'testuser', email: 'test@example.com', fullName: 'Test User' };

      mockRequest = {
        query: { username: 'testuser' },
      };

      (mockUserService.findByUsername as any).mockResolvedValue(mockUser as any);

      await UserController.getUsers(mockRequest as Request, mockResponse as Response);

      expect(mockUserService.findByUsername as any).toHaveBeenCalledWith('testuser');
      expect(mockJson).toHaveBeenCalledWith([mockUser]);
    });
  });

  describe('getUserById', () => {
    it('should get user by ID', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockUserService.findById as any).mockResolvedValue(mockUser as any);

      await UserController.getUserById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockUserService.findById as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockJson).toHaveBeenCalledWith(mockUser);
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockUserService.findById as any).mockResolvedValue(null as any);

      await UserController.getUserById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      const updatedUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'updateduser',
        email: 'updated@example.com',
        fullName: 'Updated User',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          username: 'updateduser',
          fullName: 'Updated User',
        },
      };

      (mockUserService.update as any).mockResolvedValue(updatedUser as any);

      await UserController.updateUser(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockUserService.update as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(updatedUser);
    });

    it('should return 400 if password is too short', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          password: '12345',
        },
      };

      await UserController.updateUser(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Password must be at least 6 characters long',
      });
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          username: 'updateduser',
        },
      };

      (mockUserService.update as any).mockResolvedValue(null as any);

      await UserController.updateUser(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('deleteUser', () => {
    it('should delete user successfully', async () => {
      const mockUser = {
        _id: '507f1f77bcf86cd799439011',
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockUserService.delete as any).mockResolvedValue(mockUser as any);

      await UserController.deleteUser(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockUserService.delete as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockStatus).toHaveBeenCalledWith(204);
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockUserService.delete as any).mockResolvedValue(null as any);

      await UserController.deleteUser(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });
});

