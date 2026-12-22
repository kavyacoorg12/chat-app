import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  DOCUMENT_REPOSITORY,
  type IDocumentRepository,
} from '../repositories/document.repository.js';
import {
  STORAGE_SERVICE,
  type IStorageService,
} from '../../common/storage/interface/IStorageService.js';
import { PdfExtractionService } from './pdf-extraction.service.js';
import { DocumentStatus } from '../entities/document.entity.js';
import { DOCUMENT_MESSAGES } from '../../common/constants/document.message.js';
import { TextChunkingService } from './text-chunking.service.js';
import {
  type IQdrantRepository,
  QDRANT_REPOSITORY,
} from '../../qdrant/interfaces/qdrant.repository.js';
import {
  CHUNK_REPOSITORY,
  type IChunkRepository,
} from '../repositories/chunks.repository.js';
import { randomUUID } from 'crypto';
import { EmbeddingService } from '../../embedding/embedding.service.js';
@Injectable()
export class DocumentProcessingService {
  constructor(
    @Inject(DOCUMENT_REPOSITORY)
    private readonly documentRepository: IDocumentRepository,

    @Inject(STORAGE_SERVICE)
    private readonly storageService: IStorageService,
    private readonly textChunkingService: TextChunkingService,
    private readonly pdfExtractionService: PdfExtractionService,
    private readonly embeddingService: EmbeddingService,
    @Inject(QDRANT_REPOSITORY)
    private readonly qdrantRepository: IQdrantRepository,
    @Inject(CHUNK_REPOSITORY)
    private readonly chunkRepository: IChunkRepository,
  ) {}

  async extractDocumentText(
    documentId: string,
    userId: string,
  ): Promise<{
    extractedText: string;
    chunks: string[];
  }> {
    const document = await this.documentRepository.findById(documentId);

    if (!document) {
      throw new NotFoundException(DOCUMENT_MESSAGES.ERROR.NOT_FOUND);
    }

    if (document.userId !== userId) {
      throw new ForbiddenException(DOCUMENT_MESSAGES.ERROR.CANNOT_ACCESS);
    }

    await this.documentRepository.updateStatus(
      documentId,
      DocumentStatus.PROCESSING,
    );

    try {
      const buffer = await this.storageService.download(document.publicId);

      const extractedText = await this.pdfExtractionService.extractText(buffer);

      if (!extractedText) {
        throw new BadRequestException(DOCUMENT_MESSAGES.ERROR.NO_TEXT_FOUND);
      }
      const chunks = await this.textChunkingService.splitText(extractedText);
      const savedChunks = await this.chunkRepository.createMany(
        chunks.map((text, chunkIndex) => ({
          documentId,
          userId,
          chunkIndex,
          text,
        })),
      );
      const embeddings = await Promise.all(
        savedChunks.map((chunk) =>
          this.embeddingService.generateEmbedding(chunk.text),
        ),
      );
      const points = savedChunks.map((chunk, index) => ({
        id: randomUUID(),
        vector: embeddings[index],
        payload: {
          chunkId: chunk.id,
          documentId: chunk.documentId,
          userId: chunk.userId,
          chunkIndex: chunk.chunkIndex,
        },
      }));
      await this.qdrantRepository.upsertPoints(points);
      await this.documentRepository.updateStatus(
        documentId,
        DocumentStatus.COMPLETED,
      );
      return {
        extractedText,
        chunks,
      };
    } catch (error) {
      await this.qdrantRepository.deletePoints(documentId);
      await this.chunkRepository.deleteByDocumentId(documentId);
      await this.documentRepository.updateStatus(
        documentId,
        DocumentStatus.FAILED,
      );

      throw error;
    }
  }
}
