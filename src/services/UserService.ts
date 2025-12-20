import { Types } from 'mongoose';
import User, { IUser } from '../models/user.model.js';
import AuthService from './AuthService.js';

interface CreateUserData {
  username: string;
  email: string;
  fullName: string;
  password: string;
}

interface UpdateUserData {
  username?: string;
  email?: string;
  fullName?: string;
  password?: string;
}

class UserService {
  async create(userData: CreateUserData): Promise<IUser> {
    const hashedPassword = await AuthService.hashPassword(userData.password);
    const user = new User({
      ...userData,
      password: hashedPassword
    });
    return await user.save();
  }

  async findAll(filter: Record<string, unknown> = {}): Promise<IUser[]> {
    return await User.find(filter).select('-password -refreshToken');
  }

  async findById(id: string | Types.ObjectId): Promise<IUser | null> {
    return await User.findById(id).select('-password -refreshToken');
  }

  async findByIdWithPassword(id: string | Types.ObjectId): Promise<IUser | null> {
    return await User.findById(id);
  }

  async findByUsername(username: string): Promise<IUser | null> {
    return await User.findOne({ username }).select('-password -refreshToken');
  }

  async findByUsernameWithPassword(username: string): Promise<IUser | null> {
    return await User.findOne({ username });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await User.findOne({ email }).select('-password -refreshToken');
  }

  async findByEmailWithPassword(email: string): Promise<IUser | null> {
    return await User.findOne({ email });
  }

  async update(id: string | Types.ObjectId, userData: UpdateUserData): Promise<IUser | null> {
    const updateData: UpdateUserData = { ...userData };
    
    if (userData.password) {
      updateData.password = await AuthService.hashPassword(userData.password);
    }

    return await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password -refreshToken');
  }

  async updateRefreshToken(id: string | Types.ObjectId, refreshToken: string | null): Promise<IUser | null> {
    return await User.findByIdAndUpdate(
      id,
      { refreshToken },
      { new: true }
    );
  }

  async delete(id: string | Types.ObjectId): Promise<IUser | null> {
    return await User.findByIdAndDelete(id);
  }
}

export default new UserService();
