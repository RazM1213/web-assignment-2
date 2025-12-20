import express, { Request, Response } from 'express';
import MongoDatabase from './src/database/MongoDatabase.js';
import PostController from './src/controllers/PostController.js';
import CommentController from './src/controllers/CommentController.js';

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

app.post('/post', PostController.createPost.bind(PostController));
app.get('/post', PostController.getPosts.bind(PostController));
app.get('/post/:id', PostController.getPostById.bind(PostController));
app.put('/post/:id', PostController.updatePost.bind(PostController));
app.delete('/post/:id', PostController.deletePost.bind(PostController));

app.post('/comment', CommentController.createComment.bind(CommentController));
app.get('/comment', CommentController.getComments.bind(CommentController));
app.get('/comment/:id', CommentController.getCommentById.bind(CommentController));
app.put('/comment/:id', CommentController.updateComment.bind(CommentController));
app.delete('/comment/:id', CommentController.deleteComment.bind(CommentController));

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

