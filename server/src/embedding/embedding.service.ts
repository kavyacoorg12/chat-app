import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  pipeline,
  type FeatureExtractionPipeline,
} from '@huggingface/transformers';

@Injectable()
export class EmbeddingService implements OnModuleInit {
  private extractor!: FeatureExtractionPipeline;

  async onModuleInit() {
    this.extractor = await pipeline(
      'feature-extraction',
      'BAAI/bge-small-en-v1.5',
    );
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const output = await this.extractor(text, {
      pooling: 'cls',
      normalize: true,
    });
    return Array.from(output.data);
  }
  async generateQueryEmbedding(text:string):Promise<number[]>
  {
    const prefixedQuery=`Represent this sentence for searching relevant passages:${text}`
    const output=await this.extractor(prefixedQuery,{
      pooling:'cls',
      normalize:true
    })
    return Array.from(output.data)
  }
}
