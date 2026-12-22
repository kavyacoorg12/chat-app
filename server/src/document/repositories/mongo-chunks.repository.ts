import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model, Types } from 'mongoose';
import { ChunkSchema } from '../schemas/chunks.schema.js';
import { IChunkRepository } from './chunks.repository.js';
import { Chunk } from '../entities/chunks.entity.js';

type ChunkDoc = HydratedDocument<ChunkSchema>;

@Injectable()
export class ChunkRepository implements IChunkRepository {
  constructor(
    @InjectModel(ChunkSchema.name)
    private readonly chunkModel: Model<ChunkSchema>,
  ) {}

  async createMany(
    chunks: Omit<Chunk, 'id' | 'createdAt' | 'updatedAt'>[],
  ): Promise<Chunk[]> {
    const docs = await this.chunkModel.insertMany(
      chunks.map((chunk) => ({
        ...chunk,
        documentId: new Types.ObjectId(chunk.documentId),
        userId: new Types.ObjectId(chunk.userId),
      })),
    );

    return docs.map((doc) => this.map(doc));
  }

  async findById(id: string): Promise<Chunk | null> {
    const doc = await this.chunkModel.findById(id);

    return doc ? this.map(doc) : null;
  }
  async findByDocumentId(documentId: string): Promise<Chunk[]> {
    const docs = await this.chunkModel
      .find({ documentId: new Types.ObjectId(documentId) })
      .sort({ chunkIndex: 1 });

    return docs.map((doc) => this.map(doc));
  }
  async deleteByDocumentId(documentId: string): Promise<void> {
    await this.chunkModel.deleteMany({
      documentId: new Types.ObjectId(documentId),
    });
  }
  private map(doc: ChunkDoc): Chunk {
    return {
      id: doc._id.toString(),
      documentId: doc.documentId.toString(),
      userId: doc.userId.toString(),
      chunkIndex: doc.chunkIndex,
      text: doc.text,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}
