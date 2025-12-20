import { Types } from 'mongoose';
import Post, { IPost } from '../models/post.model.js';
import Comment from '../models/comment.model.js';
import User from '../models/user.model.js';

interface CreatePostData {
  title: string;
  content: string;
  userId: string | Types.ObjectId;
}

interface UpdatePostData {
  title?: string;
  content?: string;
  userId?: string | Types.ObjectId;
}

class PostService {
  async create(postData: CreatePostData): Promise<IPost> {
    const user = await User.findById(postData.userId);
    if (!user) {
      throw new Error('User not found');
    }

    const post = new Post(postData);
    return await post.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IPost[]> {
    return await Post.find(filter).populate('userId', 'username email fullName');
  }

  async findById(id: string | Types.ObjectId): Promise<IPost | null> {
    return await Post.findById(id).populate('userId', 'username email fullName');
  }

  async findByUserId(userId: string | Types.ObjectId): Promise<IPost[]> {
    return await Post.find({ userId }).populate('userId', 'username email fullName');
  }

  async update(id: string | Types.ObjectId, postData: UpdatePostData): Promise<IPost | null> {
    if (postData.userId) {
      const user = await User.findById(postData.userId);
      if (!user) {
        throw new Error('User not found');
      }
    }

    return await Post.findByIdAndUpdate(
      id,
      postData,
      { new: true, runValidators: true }
    ).populate('userId', 'username email fullName');
  }

  async delete(id: string | Types.ObjectId): Promise<IPost | null> {
    await Comment.deleteMany({ postId: id });
    return await Post.findByIdAndDelete(id);
  }
}

export default new PostService();
