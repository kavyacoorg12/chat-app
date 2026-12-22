import { Chunk } from '../entities/chunks.entity.js';

export interface IChunkRepository {
  createMany(
    chunks: Omit<Chunk, 'id' | 'createdAt' | 'updatedAt'>[],
  ): Promise<Chunk[]>;
  findById(id: string): Promise<Chunk | null>;
  findByDocumentId(documentId: string): Promise<Chunk[]>;
  deleteByDocumentId(documentId: string): Promise<void>;
}

export const CHUNK_REPOSITORY = Symbol('CHUNK_REPOSITORY');
