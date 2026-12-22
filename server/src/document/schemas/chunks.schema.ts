import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class ChunkSchema {
  @Prop({ required: true, type: Types.ObjectId, ref: 'Document' })
  documentId: Types.ObjectId;
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;
  @Prop({ required: true })
  chunkIndex: number;
  @Prop({ required: true })
  text: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export const  chunkSchema=SchemaFactory.createForClass(ChunkSchema)
