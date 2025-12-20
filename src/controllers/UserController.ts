import { Request, Response } from 'express';
import UserService from '../services/UserService.js';
import AuthService from '../services/AuthService.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

interface RegisterRequest {
  username: string;
  email: string;
  fullName: string;
  password: string;
}

interface LoginRequest {
  username?: string;
  email?: string;
  password: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

interface UpdateUserRequest {
  username?: string;
  email?: string;
  fullName?: string;
  password?: string;
}

class UserController {
  async register(req: Request<{}, {}, RegisterRequest>, res: Response): Promise<void> {
    try {
      const { username, email, fullName, password } = req.body;

      if (!username || !email || !fullName || !password) {
        res.status(400).json({
          error: 'Missing required fields: username, email, fullName, password'
        });
        return;
      }

      if (password.length < 6) {
        res.status(400).json({
          error: 'Password must be at least 6 characters long'
        });
        return;
      }

      // Check if user already exists
      const existingUser = await UserService.findByUsername(username) || await UserService.findByEmail(email);
      if (existingUser) {
        res.status(409).json({ error: 'Username or email already exists' });
        return;
      }

      const user = await UserService.create({ username, email, fullName, password });

      // Generate tokens
      const tokenPair = AuthService.generateTokenPair({
        userId: user._id.toString(),
        username: user.username,
        email: user.email
      });

      // Save refresh token to database
      await UserService.updateRefreshToken(user._id, tokenPair.refreshToken);

      // Return user without sensitive data
      const userResponse = {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        accessToken: tokenPair.accessToken,
        refreshToken: tokenPair.refreshToken
      };

      res.status(201).json(userResponse);
    } catch (error) {
      if (error instanceof Error && error.message.includes('E11000')) {
        res.status(409).json({ error: 'Username or email already exists' });
        return;
      }
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async login(req: Request<{}, {}, LoginRequest>, res: Response): Promise<void> {
    try {
      const { username, email, password } = req.body;

      if (!password || (!username && !email)) {
        res.status(400).json({
          error: 'Missing required fields: password and (username or email)'
        });
        return;
      }

      // Find user by username or email
      const user = username
        ? await UserService.findByUsernameWithPassword(username)
        : await UserService.findByEmailWithPassword(email!);

      if (!user) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      // Verify password
      const isPasswordValid = await AuthService.comparePassword(password, user.password);
      if (!isPasswordValid) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      // Generate tokens
      const tokenPair = AuthService.generateTokenPair({
        userId: user._id.toString(),
        username: user.username,
        email: user.email
      });

      // Save refresh token to database
      await UserService.updateRefreshToken(user._id, tokenPair.refreshToken);

      // Return user without sensitive data
      const userResponse = {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        accessToken: tokenPair.accessToken,
        refreshToken: tokenPair.refreshToken
      };

      res.json(userResponse);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      // Remove refresh token from database
      await UserService.updateRefreshToken(userId, null);

      res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  }

  async refreshToken(req: Request<{}, {}, RefreshTokenRequest>, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token is required' });
        return;
      }

      // Verify refresh token
      const payload = AuthService.verifyRefreshToken(refreshToken);
      if (!payload) {
        res.status(401).json({ error: 'Invalid or expired refresh token' });
        return;
      }

      // Verify token exists in database
      const user = await UserService.findByIdWithPassword(payload.userId);
      if (!user || user.refreshToken !== refreshToken) {
        res.status(401).json({ error: 'Invalid refresh token' });
        return;
      }

      // Generate new token pair
      const tokenPair = AuthService.generateTokenPair({
        userId: user._id.toString(),
        username: user.username,
        email: user.email
      });

      // Update refresh token in database
      await UserService.updateRefreshToken(user._id, tokenPair.refreshToken);

      res.json({
        accessToken: tokenPair.accessToken,
        refreshToken: tokenPair.refreshToken
      });
    } catch (error) {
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
      const { username, email, fullName, password } = req.body;

      const updateData: UpdateUserRequest = {};
      if (username !== undefined) updateData.username = username;
      if (email !== undefined) updateData.email = email;
      if (fullName !== undefined) updateData.fullName = fullName;
      if (password !== undefined) {
        if (password.length < 6) {
          res.status(400).json({ error: 'Password must be at least 6 characters long' });
          return;
        }
        updateData.password = password;
      }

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
