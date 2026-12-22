import { Module } from '@nestjs/common';
import { QdrantModule } from '../qdrant/qdrant.module.js';
import { DocumentModule } from '../document/document.module.js';
import { EmbeddingModule } from '../embedding/embedding.module.js';

@Module({
  imports:[
    QdrantModule,
    DocumentModule,
    EmbeddingModule
  ],
  providers:[],
  exports:[]
})
export class SearchModule {}
