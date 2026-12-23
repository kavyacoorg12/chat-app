import { Module } from '@nestjs/common';
import { QdrantModule } from '../qdrant/qdrant.module.js';
import { DocumentModule } from '../document/document.module.js';
import { EmbeddingModule } from '../embedding/embedding.module.js';
import { SearchController } from './search.controller.js';
import { SemanticSearchService } from './services/semantic-search.service.js';

@Module({
  imports:[
    QdrantModule,
    DocumentModule,
    EmbeddingModule
  ],
  providers:[SemanticSearchService],
  exports:[SemanticSearchService],
  controllers: [SearchController]
})
export class SearchModule {}
