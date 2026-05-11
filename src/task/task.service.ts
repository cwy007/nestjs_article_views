import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class TaskService {

  @Cron(CronExpression.EVERY_10_SECONDS)
  handleCron() {
    console.log('Cron job executed at', new Date());
  }
}
