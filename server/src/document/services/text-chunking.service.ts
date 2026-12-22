import { Injectable, OnModuleInit } from '@nestjs/common';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { ConfigService } from '@nestjs/config';
import { AutoTokenizer } from '@huggingface/transformers';

@Injectable()
export class TextChunkingService implements OnModuleInit {
  private tokenizer!: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>>;
  private splitter: RecursiveCharacterTextSplitter;

  constructor(private readonly configService: ConfigService) {}
  async onModuleInit() {
    this.tokenizer = await AutoTokenizer.from_pretrained(
      'BAAI/bge-small-en-v1.5',
    );
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: this.configService.getOrThrow<number>('rag.rag_chunk_size'),
      chunkOverlap: this.configService.getOrThrow<number>(
        'rag.rag_chunk_overlap',
      ),
      lengthFunction: (text) => this.tokenizer.encode(text).length,
    });
  }
  async splitText(text: string): Promise<string[]> {
    return this.splitter.splitText(text);
  }
  getTokenCount(text: string): number {
    return this.tokenizer.encode(text).length;
  }
}
