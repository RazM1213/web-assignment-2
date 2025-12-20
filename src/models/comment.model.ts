import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IComment extends Document {
  content: string;
  author: string;
  postId: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const commentSchema = new Schema<IComment>({
  content: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true
  },
  postId: {
    type: Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  }
}, {
  timestamps: true
});

const Comment: Model<IComment> = mongoose.model<IComment>('Comment', commentSchema);

export default Comment;

