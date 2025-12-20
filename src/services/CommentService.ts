import { Types } from 'mongoose';
import Comment, { IComment } from '../models/comment.model.js';
import Post from '../models/post.model.js';

interface CreateCommentData {
  content: string;
  author: string;
  postId: string | Types.ObjectId;
}

interface UpdateCommentData {
  content?: string;
  author?: string;
  postId?: string | Types.ObjectId;
}

class CommentService {
  async create(commentData: CreateCommentData): Promise<IComment> {
    const post = await Post.findById(commentData.postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const comment = new Comment(commentData);
    return await comment.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IComment[]> {
    return await Comment.find(filter);
  }

  async findById(id: string | Types.ObjectId): Promise<IComment | null> {
    return await Comment.findById(id);
  }

  async findByPostId(postId: string | Types.ObjectId): Promise<IComment[]> {
    return await Comment.find({ postId });
  }

  async update(id: string | Types.ObjectId, commentData: UpdateCommentData): Promise<IComment | null> {
    if (commentData.postId) {
      const post = await Post.findById(commentData.postId);
      if (!post) {
        throw new Error('Post not found');
      }
    }

    return await Comment.findByIdAndUpdate(
      id,
      commentData,
      { new: true, runValidators: true }
    );
  }

  async delete(id: string | Types.ObjectId): Promise<IComment | null> {
    return await Comment.findByIdAndDelete(id);
  }
}

export default new CommentService();

