import { Schema, model, Types, HydratedDocument } from 'mongoose';

export const MIN_YEAR = 1888; // first known film
export const maxYear = () => new Date().getFullYear() + 5;

export interface IMovie {
  title: string;
  releaseYear: number;
  genres: string[];
  director: string;
  actors: string[];
  description?: string;
  createdBy: Types.ObjectId;
  averageRating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type MovieDocument = HydratedDocument<IMovie>;

const movieSchema = new Schema<IMovie>(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 200 },
    releaseYear: {
      type: Number,
      required: [true, 'Release year is required'],
      min: MIN_YEAR,
      validate: {
        validator: (v: number) => Number.isInteger(v) && v <= maxYear(),
        message: 'Invalid release year',
      },
    },
    genres: {
      type: [{ type: String, trim: true }],
      validate: {
        validator: (v: string[]) => v.length > 0,
        message: 'At least one genre is required',
      },
    },
    director: {
      type: String,
      required: [true, 'Director is required'],
      trim: true,
      maxlength: 100,
    },
    actors: { type: [{ type: String, trim: true }], default: [] },
    description: { type: String, trim: true, maxlength: 2000 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    // kept up to date by the review service
    averageRating: { type: Number, default: 0, min: 0 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        return ret;
      },
    },
  },
);

movieSchema.index({ title: 1, releaseYear: 1 }, { unique: true });
movieSchema.index({ genres: 1 });
movieSchema.index({ releaseYear: 1 });
movieSchema.index({ averageRating: -1 });

export const Movie = model<IMovie>('Movie', movieSchema);
