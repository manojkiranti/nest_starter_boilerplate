import { Module } from '@nestjs/common';
import { TasksService } from './tasks/tasks.service';

@Module({
  imports: [],
  providers: [TasksService],
})
export class SchedulerModule {}
