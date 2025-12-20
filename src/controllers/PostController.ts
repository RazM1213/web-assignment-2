import { Request, Response } from 'express';
import PostService from '../services/PostService.js';

interface CreatePostRequest {
  title: string;
  content: string;
  sender: string;
}

interface UpdatePostRequest {
  title: string;
  content: string;
  sender: string;
}

class PostController {
  async createPost(req: Request<{}, {}, CreatePostRequest>, res: Response): Promise<void> {
    try {
      const { title, content, sender } = req.body;

      if (!title || !content || !sender) {
        res.status(400).json({
          error: 'Missing required fields: title, content, sender'
        });
        return;
      }

      const post = await PostService.create({ title, content, sender });
      res.status(201).json(post);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getPosts(req: Request<{}, {}, {}, { sender?: string }>, res: Response): Promise<void> {
    try {
      const { sender } = req.query;

      let posts;
      if (sender) {
        posts = await PostService.findBySender(sender);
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
      const { title, content, sender } = req.body;

      if (!title || !content || !sender) {
        res.status(400).json({
          error: 'Missing required fields: title, content, sender'
        });
        return;
      }

      const post = await PostService.update(req.params.id, {
        title,
        content,
        sender
      });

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

