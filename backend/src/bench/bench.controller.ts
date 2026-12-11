import { Controller, Get } from '@nestjs/common';
import { BenchService } from './bench.service';
import type { BenchResponse } from './bench.types';

@Controller('bench')
export class BenchController {
  constructor(private readonly bench: BenchService) {}

  @Get()
  getBench(): Promise<BenchResponse> {
    return this.bench.getBench();
  }
}
