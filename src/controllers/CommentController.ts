import { Request, Response } from 'express';
import CommentService from '../services/CommentService.js';

interface CreateCommentRequest {
  content: string;
  userId: string;
  postId: string;
}

interface UpdateCommentRequest {
  content?: string;
  userId?: string;
  postId?: string;
}

class CommentController {
  async createComment(req: Request<{}, {}, CreateCommentRequest>, res: Response): Promise<void> {
    try {
      const { content, userId, postId } = req.body;

      if (!content || !userId || !postId) {
        res.status(400).json({
          error: 'Missing required fields: content, userId, postId'
        });
        return;
      }

      const comment = await CommentService.create({ content, userId, postId });
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof Error && (error.message === 'Post not found' || error.message === 'User not found')) {
        res.status(404).json({ error: error.message });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getComments(req: Request<{}, {}, {}, { postId?: string; userId?: string }>, res: Response): Promise<void> {
    try {
      const { postId, userId } = req.query;

      let comments;
      if (postId) {
        comments = await CommentService.findByPostId(postId);
      } else if (userId) {
        comments = await CommentService.findByUserId(userId);
      } else {
        comments = await CommentService.findAll();
      }

      res.json(comments);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getCommentById(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const comment = await CommentService.findById(req.params.id);

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.json(comment);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async updateComment(req: Request<{ id: string }, {}, UpdateCommentRequest>, res: Response): Promise<void> {
    try {
      const { content, userId, postId } = req.body;

      const updateData: UpdateCommentRequest = {};
      if (content !== undefined) updateData.content = content;
      if (userId !== undefined) updateData.userId = userId;
      if (postId !== undefined) updateData.postId = postId;

      const comment = await CommentService.update(req.params.id, updateData);

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.json(comment);
    } catch (error) {
      if (error instanceof Error && (error.message === 'Post not found' || error.message === 'User not found')) {
        res.status(404).json({ error: error.message });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async deleteComment(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const comment = await CommentService.delete(req.params.id);

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }
}

export default new CommentController();
