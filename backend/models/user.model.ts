import mongoose, { Schema, Document } from "mongoose";

export interface ILastLessonMeta {
  level: string;
  language: string;
  role: string;
  topic: string;
  durationMin: number;
  startedAt?: Date;
  endedAt?: Date;
}

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  lastLessonMeta?: ILastLessonMeta;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String, trim: true },
    lastLoginAt: { type: Date },
    lastLessonMeta: {
      type: {
        level: { type: String },
        language: { type: String },
        role: { type: String },
        topic: { type: String },
        durationMin: { type: Number },
        startedAt: { type: Date },
        endedAt: { type: Date },
      },
      default: undefined,
    },
  },
  { timestamps: true, bufferCommands: false },
);

export const UserModel = mongoose.model<IUser>("User", UserSchema);
