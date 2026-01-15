import { IsString, IsNumber, IsOptional, IsEnum } from 'class-validator';

export enum EventAction {
  VIEW = 'view',
  CLICK = 'click',
  PURCHASE = 'purchase',
  ADD_TO_CART = 'add_to_cart',
  REMOVE_FROM_CART = 'remove_from_cart',
}

export class CreateEventDto {
  @IsString()
  userId: string;

  @IsString()
  productId: string;

  @IsEnum(EventAction)
  action: EventAction;

  @IsNumber()
  timestamp: number;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsString()
  category?: string;
}