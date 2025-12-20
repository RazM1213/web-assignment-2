import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IPost extends Document {
  title: string;
  content: string;
  userId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const postSchema = new Schema<IPost>({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

const Post: Model<IPost> = mongoose.model<IPost>('Post', postSchema);

export default Post;
