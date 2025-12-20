import express, { Request, Response } from 'express';
import MongoDatabase from './src/database/MongoDatabase.js';
import UserController from './src/controllers/UserController.js';
import PostController from './src/controllers/PostController.js';
import CommentController from './src/controllers/CommentController.js';
import { authenticate } from './src/middleware/auth.middleware.js';

const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

await MongoDatabase.connect();

app.get('/health', (_req: Request, res: Response) => {
  const healthStatus = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: MongoDatabase.isConnected() ? 'Connected' : 'Disconnected'
  };
  
  const statusCode = MongoDatabase.isConnected() ? 200 : 503;
  res.status(statusCode).json(healthStatus);
});

// Authentication routes
app.post('/auth/register', UserController.register.bind(UserController));
app.post('/auth/login', UserController.login.bind(UserController));
app.post('/auth/logout', authenticate, UserController.logout.bind(UserController));
app.post('/auth/refresh', UserController.refreshToken.bind(UserController));

// User routes (protected)
app.get('/user', authenticate, UserController.getUsers.bind(UserController));
app.get('/user/:id', authenticate, UserController.getUserById.bind(UserController));
app.put('/user/:id', authenticate, UserController.updateUser.bind(UserController));
app.delete('/user/:id', authenticate, UserController.deleteUser.bind(UserController));

// Post routes
app.post('/post', authenticate, PostController.createPost.bind(PostController));
app.get('/post', PostController.getPosts.bind(PostController));
app.get('/post/:id', PostController.getPostById.bind(PostController));
app.put('/post/:id', authenticate, PostController.updatePost.bind(PostController));
app.delete('/post/:id', authenticate, PostController.deletePost.bind(PostController));

// Comment routes
app.post('/comment', authenticate, CommentController.createComment.bind(CommentController));
app.get('/comment', CommentController.getComments.bind(CommentController));
app.get('/comment/:id', CommentController.getCommentById.bind(CommentController));
app.put('/comment/:id', authenticate, CommentController.updateComment.bind(CommentController));
app.delete('/comment/:id', authenticate, CommentController.deleteComment.bind(CommentController));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

