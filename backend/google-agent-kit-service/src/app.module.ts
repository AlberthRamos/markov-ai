import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GoogleAgentController } from './google-agent.controller';
import { GoogleAgentService } from './google-agent.service';
import { GoogleAgentADKService } from './google-agent-adk.service';
import { LearningService } from './learning.service';
import { VirtualStoreQueryService } from './services/virtual-store-query.service';
import { DatabaseService } from './services/database.service';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    RedisModule,
  ],
  controllers: [GoogleAgentController],
  providers: [
    {
      provide: GoogleAgentService,
      useClass: GoogleAgentADKService, // Use ADK service instead
    },
    LearningService,
    VirtualStoreQueryService,
    DatabaseService,
  ],
})
export class AppModule {}