import { Inject, Injectable } from '@nestjs/common';
import {
  type IQdrantRepository,
  QDRANT_REPOSITORY,
} from '../../qdrant/interfaces/qdrant.repository.js';
import { EmbeddingService } from '../../embedding/embedding.service.js';
import {
  CHUNK_REPOSITORY,
  type IChunkRepository,
} from '../../document/repositories/chunks.repository.js';
import { Chunk } from '../../document/entities/chunks.entity.js';

export interface SemanticSearchResult extends Chunk {
  score: number;
}
@Injectable()
export class SemanticSearchService {
  constructor(
    private readonly embeddingService: EmbeddingService,
    @Inject(QDRANT_REPOSITORY)
    private readonly qdrantRepository: IQdrantRepository,
    @Inject(CHUNK_REPOSITORY)
    private readonly chunkRepository: IChunkRepository,
  ) {}

  async search(
    query: string,
    userId: string,
    limit: number=5,
  ): Promise<SemanticSearchResult[]> {
    console.log('Query:', query);
console.log('UserId:', userId);
    const queryVector =
      await this.embeddingService.generateQueryEmbedding(query);
      console.log('Vector dimensions:', queryVector.length);

    const queryResult = await this.qdrantRepository.searchVectors(
      queryVector,
      limit,
      userId,
    );
    console.log('Qdrant results:', queryResult);
    const chunks = await Promise.all(
      queryResult.map(async (result) => {
        if (!result.payload) {
          return null;
        }
        const chunk = await this.chunkRepository.findById(
          result.payload.chunkId,
        );
        if (!chunk||chunk.userId!==userId) {
          return null;
        }
        return {
          ...chunk,
          score: result.score,
        };
      }),
    );
    console.log(chunks)
    return chunks.filter(
      (chunk): chunk is SemanticSearchResult => chunk !== null,
    );
  }
}
