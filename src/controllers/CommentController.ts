import { Request, Response } from 'express';
import CommentService from '../services/CommentService.js';

interface CreateCommentRequest {
  content: string;
  author: string;
  postId: string;
}

interface UpdateCommentRequest {
  content: string;
  author: string;
  postId: string;
}

class CommentController {
  async createComment(req: Request<{}, {}, CreateCommentRequest>, res: Response): Promise<void> {
    try {
      const { content, author, postId } = req.body;

      if (!content || !author || !postId) {
        res.status(400).json({
          error: 'Missing required fields: content, author, postId'
        });
        return;
      }

      const comment = await CommentService.create({ content, author, postId });
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof Error && error.message === 'Post not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getComments(req: Request<{}, {}, {}, { postId?: string }>, res: Response): Promise<void> {
    try {
      const { postId } = req.query;

      let comments;
      if (postId) {
        comments = await CommentService.findByPostId(postId);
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
      const { content, author, postId } = req.body;

      if (!content || !author || !postId) {
        res.status(400).json({
          error: 'Missing required fields: content, author, postId'
        });
        return;
      }

      const comment = await CommentService.update(req.params.id, {
        content,
        author,
        postId
      });

      if (!comment) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }

      res.json(comment);
    } catch (error) {
      if (error instanceof Error && error.message === 'Post not found') {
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

