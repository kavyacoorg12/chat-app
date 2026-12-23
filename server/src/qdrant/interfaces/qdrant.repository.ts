
export interface QdrantPoint {
  id: string;
  vector: number[];
  payload: {
    chunkId: string;
    documentId: string;
    userId: string;
    chunkIndex: number;
  };
}

export interface QdrantSearchResult {
  id: string;
  score: number;
  payload?: QdrantPoint['payload'];
}
export interface IQdrantRepository {
  createCollection(): Promise<void>;
  createPayloadIndex():Promise<void>
  collectionExists(): Promise<boolean>;
  upsertPoints(points: QdrantPoint[]): Promise<void>;
  searchVectors(
    vector: number[],
    limit: number,
    userId: string,
  ): Promise<QdrantSearchResult[]>;
  deletePoints(documentId: string): Promise<void>;
}

export const QDRANT_REPOSITORY = Symbol('QDRANT_REPOSITORY');
