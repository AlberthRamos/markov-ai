import { IsString, IsObject, IsOptional, IsNumber, IsEnum } from 'class-validator';

export class ProcessRequestDto {
  @IsString()
  userId!: string;

  @IsString()
  eventType!: string;

  @IsString()
  action!: string;

  @IsObject()
  context!: Record<string, any>;

  @IsOptional()
  @IsNumber()
  timestamp?: number;
}

export class ChatRequestDto {
  @IsString()
  userId!: string;

  @IsString()
  message!: string;

  @IsOptional()
  @IsObject()
  context?: Record<string, any>;

  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class AnalyzeRequestDto {
  @IsString()
  userId!: string;

  @IsObject()
  data!: Record<string, any>;

  @IsEnum(['sentiment', 'classification', 'extraction', 'recommendation'])
  analysisType!: 'sentiment' | 'classification' | 'extraction' | 'recommendation';

  @IsOptional()
  @IsObject()
  context?: Record<string, any>;
}