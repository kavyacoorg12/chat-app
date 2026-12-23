import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { SemanticSearchService } from './services/semantic-search.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { type AuthenticatedRequest } from '../common/types/authenticated.request.types.js';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService:SemanticSearchService){}
  @Get()
  @UseGuards(JwtAuthGuard)
  async search(@Query('query') query:string,@Req() request:AuthenticatedRequest){
    return this.searchService.search(query,request.user.id,5)
  }
}
