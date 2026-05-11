import { Inject, Injectable } from '@nestjs/common';
import { Cron, CronExpression, Interval, Timeout } from '@nestjs/schedule';
import { ArticleService } from 'src/article/article.service';

@Injectable()
export class TaskService {

  @Inject(ArticleService)
  private articleService: ArticleService;

  @Cron(CronExpression.EVERY_DAY_AT_4AM, {
    name: 'dailyFlushTask',
  })
  handleCron() {
    console.log('Cron job executed at', new Date());
    this.articleService.flushRedisToDb();
  }

  @Cron(CronExpression.EVERY_5_SECONDS, {
    name: 'every5SecondsTask',
  })
  handleCronEvery5Seconds() {
    // console.log('Cron job executed every 5 seconds at', new Date());
  }

  @Interval('intervalTask', 10000)
  handleInterval() {
    console.log('Interval task executed at', new Date());
  }

  @Timeout('timeoutTask', 5000)
  handleTimeout() {
    console.log('Timeout task executed at', new Date());
  }
}
