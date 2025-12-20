import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Request, Response } from 'express';
import PostController from '../PostController.js';

jest.mock('../../services/PostService.js', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByUserId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

import PostService from '../../services/PostService.js';

const mockPostService = PostService as any;

describe('PostController', () => {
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
    if (!mockPostService.create?.mockResolvedValue) {
      mockPostService.create = jest.fn();
      mockPostService.findAll = jest.fn();
      mockPostService.findById = jest.fn();
      mockPostService.findByUserId = jest.fn();
      mockPostService.update = jest.fn();
      mockPostService.delete = jest.fn();
    }
  });

  describe('createPost', () => {
    it('should create a post successfully', async () => {
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Post',
        content: 'Test content',
        userId: '507f1f77bcf86cd799439012',
      };

      mockRequest = {
        body: {
          title: 'Test Post',
          content: 'Test content',
          userId: '507f1f77bcf86cd799439012',
        },
      };

      (mockPostService.create as any).mockResolvedValue(mockPost as any);

      await PostController.createPost(mockRequest as Request, mockResponse as Response);

      expect(mockPostService.create as any).toHaveBeenCalledWith({
        title: 'Test Post',
        content: 'Test content',
        userId: '507f1f77bcf86cd799439012',
      });
      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith(mockPost);
    });

    it('should return 400 if required fields are missing', async () => {
      mockRequest = {
        body: {
          title: 'Test Post',
          // missing content and userId
        },
      };

      await PostController.createPost(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Missing required fields: title, content, userId',
      });
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        body: {
          title: 'Test Post',
          content: 'Test content',
          userId: '507f1f77bcf86cd799439012',
        },
      };

      (mockPostService.create as any).mockRejectedValue(new Error('User not found'));

      await PostController.createPost(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('getPosts', () => {
    it('should get all posts', async () => {
      const mockPosts = [
        { _id: '1', title: 'Post 1', content: 'Content 1', userId: 'user1' },
        { _id: '2', title: 'Post 2', content: 'Content 2', userId: 'user2' },
      ];

      mockRequest = {
        query: {},
      };

      (mockPostService.findAll as any).mockResolvedValue(mockPosts as any);

      await PostController.getPosts(mockRequest as Request, mockResponse as Response);

      expect(mockPostService.findAll as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(mockPosts);
    });

    it('should filter posts by userId', async () => {
      const mockPosts = [
        { _id: '1', title: 'Post 1', content: 'Content 1', userId: 'user1' },
      ];

      mockRequest = {
        query: { userId: 'user1' },
      };

      (mockPostService.findByUserId as any).mockResolvedValue(mockPosts as any);

      await PostController.getPosts(mockRequest as Request, mockResponse as Response);

      expect(mockPostService.findByUserId as any).toHaveBeenCalledWith('user1');
      expect(mockJson).toHaveBeenCalledWith(mockPosts);
    });
  });

  describe('getPostById', () => {
    it('should get post by ID', async () => {
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Post',
        content: 'Test content',
        userId: '507f1f77bcf86cd799439012',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockPostService.findById as any).mockResolvedValue(mockPost as any);

      await PostController.getPostById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockPostService.findById as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockJson).toHaveBeenCalledWith(mockPost);
    });

    it('should return 404 if post not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockPostService.findById as any).mockResolvedValue(null as any);

      await PostController.getPostById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Post not found',
      });
    });
  });

  describe('updatePost', () => {
    it('should update post successfully', async () => {
      const updatedPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Updated Post',
        content: 'Updated content',
        userId: '507f1f77bcf86cd799439012',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          title: 'Updated Post',
          content: 'Updated content',
        },
      };

      (mockPostService.update as any).mockResolvedValue(updatedPost as any);

      await PostController.updatePost(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockPostService.update as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(updatedPost);
    });

    it('should return 404 if post not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          title: 'Updated Post',
        },
      };

      (mockPostService.update as any).mockResolvedValue(null as any);

      await PostController.updatePost(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Post not found',
      });
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          userId: 'invalid-user-id',
        },
      };

      (mockPostService.update as any).mockRejectedValue(new Error('User not found'));

      await PostController.updatePost(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('deletePost', () => {
    it('should delete post successfully', async () => {
      const mockPost = {
        _id: '507f1f77bcf86cd799439011',
        title: 'Test Post',
        content: 'Test content',
        userId: '507f1f77bcf86cd799439012',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockPostService.delete as any).mockResolvedValue(mockPost as any);

      await PostController.deletePost(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockPostService.delete as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockStatus).toHaveBeenCalledWith(204);
    });

    it('should return 404 if post not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockPostService.delete as any).mockResolvedValue(null as any);

      await PostController.deletePost(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Post not found',
      });
    });
  });
});

