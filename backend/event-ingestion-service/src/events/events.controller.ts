import { Controller, Post, Body, HttpCode, HttpStatus, ValidationPipe } from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createEvent(@Body() createEventDto: CreateEventDto) {
    return this.eventsService.processEvent(createEventDto);
  }

  @Post('batch')
  @HttpCode(HttpStatus.CREATED)
  async createBatchEvents(@Body() createEventsDto: { events: CreateEventDto[] }) {
    return this.eventsService.processBatchEvents(createEventsDto.events);
  }
}