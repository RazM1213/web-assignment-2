import { Types } from 'mongoose';
import Post, { IPost } from '../models/post.model.js';
import Comment from '../models/comment.model.js';

interface CreatePostData {
  title: string;
  content: string;
  sender: string;
}

interface UpdatePostData {
  title?: string;
  content?: string;
  sender?: string;
}

class PostService {
  async create(postData: CreatePostData): Promise<IPost> {
    const post = new Post(postData);
    return await post.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IPost[]> {
    return await Post.find(filter);
  }

  async findById(id: string | Types.ObjectId): Promise<IPost | null> {
    return await Post.findById(id);
  }

  async findBySender(sender: string): Promise<IPost[]> {
    return await Post.find({ sender });
  }

  async update(id: string | Types.ObjectId, postData: UpdatePostData): Promise<IPost | null> {
    return await Post.findByIdAndUpdate(
      id,
      postData,
      { new: true, runValidators: true }
    );
  }

  async delete(id: string | Types.ObjectId): Promise<IPost | null> {
    await Comment.deleteMany({ postId: id });
    return await Post.findByIdAndDelete(id);
  }
}

export default new PostService();

