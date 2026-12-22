import { Module } from '@nestjs/common';
import { QDRANT_REPOSITORY } from './interfaces/qdrant.repository.js';
import { QdrantRepositoryImpl } from './repositories/qdrant.repository.impl.js';

@Module({
  providers: [{
    provide:QDRANT_REPOSITORY,
    useClass:QdrantRepositoryImpl
  }],
  exports:[QDRANT_REPOSITORY]
})
export class QdrantModule {}
