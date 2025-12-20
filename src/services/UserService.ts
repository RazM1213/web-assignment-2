import { Types } from 'mongoose';
import User, { IUser } from '../models/user.model.js';

interface CreateUserData {
  username: string;
  email: string;
  fullName: string;
}

interface UpdateUserData {
  username?: string;
  email?: string;
  fullName?: string;
}

class UserService {
  async create(userData: CreateUserData): Promise<IUser> {
    const user = new User(userData);
    return await user.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IUser[]> {
    return await User.find(filter);
  }

  async findById(id: string | Types.ObjectId): Promise<IUser | null> {
    return await User.findById(id);
  }

  async findByUsername(username: string): Promise<IUser | null> {
    return await User.findOne({ username });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email });
  }

  async update(id: string | Types.ObjectId, userData: UpdateUserData): Promise<IUser | null> {
    return await User.findByIdAndUpdate(
      id,
      userData,
      { new: true, runValidators: true }
    );
  }

  async delete(id: string | Types.ObjectId): Promise<IUser | null> {
    return await User.findByIdAndDelete(id);
  }
}

export default new UserService();

