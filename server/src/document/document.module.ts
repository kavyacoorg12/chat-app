import { Module } from '@nestjs/common';
import { DocumentController } from './document.controller.js';
import { DocumentService } from './document.service.js';
import { MongooseModule } from '@nestjs/mongoose';
import { documentSchema, DocumentSchema } from './schemas/document.schema.js';
import { DOCUMENT_REPOSITORY } from './repositories/document.repository.js';
import { DocumentRepository } from './repositories/mongo-document.repository.js';
import { StorageModule } from '../common/storage/storage.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { PdfExtractionService } from './services/pdf-extraction.service.js';
import { DocumentProcessingService } from './services/document-processing.service.js';
import { TextChunkingService } from './services/text-chunking.service.js';
import { QdrantModule } from '../qdrant/qdrant.module.js';
import { chunkSchema, ChunkSchema } from './schemas/chunks.schema.js';
import { CHUNK_REPOSITORY } from './repositories/chunks.repository.js';
import { ChunkRepository } from './repositories/mongo-chunks.repository.js';
import { EmbeddingModule } from '../embedding/embedding.module.js';

@Module({
  controllers: [DocumentController],
  imports: [
    MongooseModule.forFeature([
      {
        name: DocumentSchema.name,
        schema: documentSchema,
      },
      {
        name:ChunkSchema.name,
        schema:chunkSchema,
      }
    ]),
    StorageModule,
    AuthModule,
    QdrantModule,
    EmbeddingModule
  ],
  providers: [
    DocumentService,
    {
      provide: DOCUMENT_REPOSITORY,
      useClass: DocumentRepository,
    },
    {
     provide:CHUNK_REPOSITORY,
     useClass:ChunkRepository
    },
    PdfExtractionService,
    DocumentProcessingService,
    TextChunkingService,
  ],
  exports: [CHUNK_REPOSITORY],
})
export class DocumentModule {}
