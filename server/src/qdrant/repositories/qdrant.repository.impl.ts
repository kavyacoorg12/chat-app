import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QdrantClient } from '@qdrant/js-client-rest';
import {
  IQdrantRepository,
  QdrantPoint,
  QdrantSearchResult,
} from '../interfaces/qdrant.repository.js';

@Injectable()
export class QdrantRepositoryImpl implements IQdrantRepository ,OnModuleInit{
  private readonly client: QdrantClient;
  private readonly collectionName = 'document_chunks';

  constructor(private readonly configService: ConfigService) {
    this.client = new QdrantClient({
      url: this.configService.getOrThrow<string>(
        'qdrant.qdrant_cluster_endpoint',
      ),
      apiKey: this.configService.getOrThrow<string>('qdrant.qdrant_api_key'),
    });
   
  }

  async onModuleInit():Promise<void> {
    const exists=await this.collectionExists()
    if(!exists)
    {
     await this.createCollection()
    }
      await this.createPayloadIndex();

  }
  async createCollection(): Promise<void> {
    await this.client.createCollection(this.collectionName, {
      vectors: {
        size: 384,
        distance: 'Cosine',
      },
    });
  }
  async createPayloadIndex(): Promise<void> {
  await this.client.createPayloadIndex(this.collectionName, {
    field_name: 'userId',
    field_schema: 'keyword',
    wait: true,
  });
}
  async collectionExists(): Promise<boolean> {
    const result = await this.client.collectionExists(this.collectionName);
    return result.exists;
  }
  async upsertPoints(points: QdrantPoint[]): Promise<void> {
    await this.client.upsert(this.collectionName, {
      wait: true,
      points: points.map((point) => ({
        id: point.id,
        vector: point.vector,
        payload: point.payload,
      })),
    });
  }
  async searchVectors(
    vector: number[],
    limit: number,
    userId: string,
  ): Promise<QdrantSearchResult[]> {
    const result = await this.client.query(this.collectionName, {
      query: vector,
      limit,
      filter: {
        must: [
          {
            key: 'userId',
            match: { value: userId },
          },
        ],
      },
      with_payload: true,
    });

    return result.points.map((point) => ({
      id: String(point.id),
      score: point.score,
      payload: point.payload as QdrantPoint['payload'] | undefined,
    }));
  }

  async deletePoints(documentId: string): Promise<void> {
    await this.client.delete(this.collectionName, {
      wait: true,
      filter: {
        must: [
          {
            key: 'documentId',
            match: { value: documentId },
          },
        ],
      },
    });
  }
}
