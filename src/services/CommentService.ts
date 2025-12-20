import { Types } from 'mongoose';
import Comment, { IComment } from '../models/comment.model.js';
import Post from '../models/post.model.js';
import User from '../models/user.model.js';

interface CreateCommentData {
  content: string;
  userId: string | Types.ObjectId;
  postId: string | Types.ObjectId;
}

interface UpdateCommentData {
  content?: string;
  userId?: string | Types.ObjectId;
  postId?: string | Types.ObjectId;
}

class CommentService {
  async create(commentData: CreateCommentData): Promise<IComment> {
    const post = await Post.findById(commentData.postId);
    if (!post) {
      throw new Error('Post not found');
    }

    const user = await User.findById(commentData.userId);
    if (!user) {
      throw new Error('User not found');
    }

    const comment = new Comment(commentData);
    return await comment.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IComment[]> {
    return await Comment.find(filter).populate('userId', 'username email fullName').populate('postId', 'title');
  }

  async findById(id: string | Types.ObjectId): Promise<IComment | null> {
    return await Comment.findById(id).populate('userId', 'username email fullName').populate('postId', 'title');
  }

  async findByPostId(postId: string | Types.ObjectId): Promise<IComment[]> {
    return await Comment.find({ postId }).populate('userId', 'username email fullName');
  }

  async findByUserId(userId: string | Types.ObjectId): Promise<IComment[]> {
    return await Comment.find({ userId }).populate('userId', 'username email fullName').populate('postId', 'title');
  }

  async update(id: string | Types.ObjectId, commentData: UpdateCommentData): Promise<IComment | null> {
    if (commentData.postId) {
      const post = await Post.findById(commentData.postId);
      if (!post) {
        throw new Error('Post not found');
      }
    }

    if (commentData.userId) {
      const user = await User.findById(commentData.userId);
      if (!user) {
        throw new Error('User not found');
      }
    }

    return await Comment.findByIdAndUpdate(
      id,
      commentData,
      { new: true, runValidators: true }
    ).populate('userId', 'username email fullName').populate('postId', 'title');
  }

  async delete(id: string | Types.ObjectId): Promise<IComment | null> {
    return await Comment.findByIdAndDelete(id);
  }
}

export default new CommentService();
