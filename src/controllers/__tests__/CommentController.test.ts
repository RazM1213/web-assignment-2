import { jest, describe, it, expect, beforeEach } from '@jest/globals';
import { Request, Response } from 'express';
import CommentController from '../CommentController.js';

jest.mock('../../services/CommentService.js', () => ({
  __esModule: true,
  default: {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    findByPostId: jest.fn(),
    findByUserId: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}));

import CommentService from '../../services/CommentService.js';

const mockCommentService = CommentService as any;

describe('CommentController', () => {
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
    if (!mockCommentService.create?.mockResolvedValue) {
      mockCommentService.create = jest.fn();
      mockCommentService.findAll = jest.fn();
      mockCommentService.findById = jest.fn();
      mockCommentService.findByPostId = jest.fn();
      mockCommentService.findByUserId = jest.fn();
      mockCommentService.update = jest.fn();
      mockCommentService.delete = jest.fn();
    }
  });

  describe('createComment', () => {
    it('should create a comment successfully', async () => {
      const mockComment = {
        _id: '507f1f77bcf86cd799439011',
        content: 'Test comment',
        userId: '507f1f77bcf86cd799439012',
        postId: '507f1f77bcf86cd799439013',
      };

      mockRequest = {
        body: {
          content: 'Test comment',
          userId: '507f1f77bcf86cd799439012',
          postId: '507f1f77bcf86cd799439013',
        },
      };

      (mockCommentService.create as any).mockResolvedValue(mockComment as any);

      await CommentController.createComment(mockRequest as Request, mockResponse as Response);

      expect(mockCommentService.create as any).toHaveBeenCalledWith({
        content: 'Test comment',
        userId: '507f1f77bcf86cd799439012',
        postId: '507f1f77bcf86cd799439013',
      });
      expect(mockStatus).toHaveBeenCalledWith(201);
      expect(mockJson).toHaveBeenCalledWith(mockComment);
    });

    it('should return 400 if required fields are missing', async () => {
      mockRequest = {
        body: {
          content: 'Test comment',
          // missing userId and postId
        },
      };

      await CommentController.createComment(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(400);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Missing required fields: content, userId, postId',
      });
    });

    it('should return 404 if post not found', async () => {
      mockRequest = {
        body: {
          content: 'Test comment',
          userId: '507f1f77bcf86cd799439012',
          postId: '507f1f77bcf86cd799439013',
        },
      };

      (mockCommentService.create as any).mockRejectedValue(new Error('Post not found'));

      await CommentController.createComment(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Post not found',
      });
    });

    it('should return 404 if user not found', async () => {
      mockRequest = {
        body: {
          content: 'Test comment',
          userId: '507f1f77bcf86cd799439012',
          postId: '507f1f77bcf86cd799439013',
        },
      };

      (mockCommentService.create as any).mockRejectedValue(new Error('User not found'));

      await CommentController.createComment(mockRequest as Request, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('getComments', () => {
    it('should get all comments', async () => {
      const mockComments = [
        { _id: '1', content: 'Comment 1', userId: 'user1', postId: 'post1' },
        { _id: '2', content: 'Comment 2', userId: 'user2', postId: 'post2' },
      ];

      mockRequest = {
        query: {},
      };

      (mockCommentService.findAll as any).mockResolvedValue(mockComments as any);

      await CommentController.getComments(mockRequest as Request, mockResponse as Response);

      expect(mockCommentService.findAll as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(mockComments);
    });

    it('should filter comments by postId', async () => {
      const mockComments = [
        { _id: '1', content: 'Comment 1', userId: 'user1', postId: 'post1' },
      ];

      mockRequest = {
        query: { postId: 'post1' },
      };

      (mockCommentService.findByPostId as any).mockResolvedValue(mockComments as any);

      await CommentController.getComments(mockRequest as Request, mockResponse as Response);

      expect(mockCommentService.findByPostId as any).toHaveBeenCalledWith('post1');
      expect(mockJson).toHaveBeenCalledWith(mockComments);
    });

    it('should filter comments by userId', async () => {
      const mockComments = [
        { _id: '1', content: 'Comment 1', userId: 'user1', postId: 'post1' },
      ];

      mockRequest = {
        query: { userId: 'user1' },
      };

      (mockCommentService.findByUserId as any).mockResolvedValue(mockComments as any);

      await CommentController.getComments(mockRequest as Request, mockResponse as Response);

      expect(mockCommentService.findByUserId as any).toHaveBeenCalledWith('user1');
      expect(mockJson).toHaveBeenCalledWith(mockComments);
    });
  });

  describe('getCommentById', () => {
    it('should get comment by ID', async () => {
      const mockComment = {
        _id: '507f1f77bcf86cd799439011',
        content: 'Test comment',
        userId: '507f1f77bcf86cd799439012',
        postId: '507f1f77bcf86cd799439013',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockCommentService.findById as any).mockResolvedValue(mockComment as any);

      await CommentController.getCommentById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockCommentService.findById as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockJson).toHaveBeenCalledWith(mockComment);
    });

    it('should return 404 if comment not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockCommentService.findById as any).mockResolvedValue(null as any);

      await CommentController.getCommentById(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Comment not found',
      });
    });
  });

  describe('updateComment', () => {
    it('should update comment successfully', async () => {
      const updatedComment = {
        _id: '507f1f77bcf86cd799439011',
        content: 'Updated comment',
        userId: '507f1f77bcf86cd799439012',
        postId: '507f1f77bcf86cd799439013',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          content: 'Updated comment',
        },
      };

      (mockCommentService.update as any).mockResolvedValue(updatedComment as any);

      await CommentController.updateComment(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockCommentService.update as any).toHaveBeenCalled();
      expect(mockJson).toHaveBeenCalledWith(updatedComment);
    });

    it('should return 404 if comment not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          content: 'Updated comment',
        },
      };

      (mockCommentService.update as any).mockResolvedValue(null as any);

      await CommentController.updateComment(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Comment not found',
      });
    });

    it('should return 404 if post not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
        body: {
          postId: 'invalid-post-id',
        },
      };

      (mockCommentService.update as any).mockRejectedValue(new Error('Post not found'));

      await CommentController.updateComment(mockRequest as Request<{ id: string }, {}, any>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Post not found',
      });
    });
  });

  describe('deleteComment', () => {
    it('should delete comment successfully', async () => {
      const mockComment = {
        _id: '507f1f77bcf86cd799439011',
        content: 'Test comment',
        userId: '507f1f77bcf86cd799439012',
        postId: '507f1f77bcf86cd799439013',
      };

      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockCommentService.delete as any).mockResolvedValue(mockComment as any);

      await CommentController.deleteComment(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockCommentService.delete as any).toHaveBeenCalledWith('507f1f77bcf86cd799439011');
      expect(mockStatus).toHaveBeenCalledWith(204);
    });

    it('should return 404 if comment not found', async () => {
      mockRequest = {
        params: { id: '507f1f77bcf86cd799439011' },
      };

      (mockCommentService.delete as any).mockResolvedValue(null as any);

      await CommentController.deleteComment(mockRequest as Request<{ id: string }>, mockResponse as Response);

      expect(mockStatus).toHaveBeenCalledWith(404);
      expect(mockJson).toHaveBeenCalledWith({
        error: 'Comment not found',
      });
    });
  });
});

