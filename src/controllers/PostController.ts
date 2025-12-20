import { Request, Response } from 'express';
import PostService from '../services/PostService.js';

interface CreatePostRequest {
  title: string;
  content: string;
  userId: string;
}

interface UpdatePostRequest {
  title?: string;
  content?: string;
  userId?: string;
}

class PostController {
  async createPost(req: Request<{}, {}, CreatePostRequest>, res: Response): Promise<void> {
    try {
      const { title, content, userId } = req.body;

      if (!title || !content || !userId) {
        res.status(400).json({
          error: 'Missing required fields: title, content, userId'
        });
        return;
      }

      const post = await PostService.create({ title, content, userId });
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getPosts(req: Request<{}, {}, {}, { userId?: string }>, res: Response): Promise<void> {
    try {
      const { userId } = req.query;

      let posts;
      if (userId) {
        posts = await PostService.findByUserId(userId);
      } else {
        posts = await PostService.findAll();
      }

      res.json(posts);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getPostById(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const post = await PostService.findById(req.params.id);

      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.json(post);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async updatePost(req: Request<{ id: string }, {}, UpdatePostRequest>, res: Response): Promise<void> {
    try {
      const { title, content, userId } = req.body;

      const updateData: UpdatePostRequest = {};
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (userId !== undefined) updateData.userId = userId;

      const post = await PostService.update(req.params.id, updateData);

      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.json(post);
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async deletePost(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const post = await PostService.delete(req.params.id);

      if (!post) {
        res.status(404).json({ error: 'Post not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }
}

export default new PostController();
