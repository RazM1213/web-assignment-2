import { Request, Response } from 'express';
import UserService from '../services/UserService.js';

interface CreateUserRequest {
  username: string;
  email: string;
  fullName: string;
}

interface UpdateUserRequest {
  username?: string;
  email?: string;
  fullName?: string;
}

class UserController {
  async createUser(req: Request<{}, {}, CreateUserRequest>, res: Response): Promise<void> {
    try {
      const { username, email, fullName } = req.body;

      if (!username || !email || !fullName) {
        res.status(400).json({
          error: 'Missing required fields: username, email, fullName'
        });
        return;
      }

      const user = await UserService.create({ username, email, fullName });
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof Error && error.message.includes('E11000')) {
        res.status(409).json({ error: 'Username or email already exists' });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getUsers(req: Request<{}, {}, {}, { username?: string; email?: string }>, res: Response): Promise<void> {
    try {
      const { username, email } = req.query;

      let users;
      if (username) {
        const user = await UserService.findByUsername(username);
        users = user ? [user] : [];
      } else if (email) {
        const user = await UserService.findByEmail(email);
        users = user ? [user] : [];
      } else {
        users = await UserService.findAll();
      }

      res.json(users);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async getUserById(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const user = await UserService.findById(req.params.id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(user);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async updateUser(req: Request<{ id: string }, {}, UpdateUserRequest>, res: Response): Promise<void> {
    try {
      const { username, email, fullName } = req.body;

      const updateData: UpdateUserRequest = {};
      if (username !== undefined) updateData.username = username;
      if (email !== undefined) updateData.email = email;
      if (fullName !== undefined) updateData.fullName = fullName;

      const user = await UserService.update(req.params.id, updateData);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(user);
    } catch (error) {
      if (error instanceof Error && error.message.includes('E11000')) {
        res.status(409).json({ error: 'Username or email already exists' });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async deleteUser(req: Request<{ id: string }>, res: Response): Promise<void> {
    try {
      const user = await UserService.delete(req.params.id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }
}

export default new UserController();

