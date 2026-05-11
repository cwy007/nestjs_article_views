import { Inject, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './user/user.module';
import { ArticleModule } from './article/article.module';
import { User } from './user/entities/user.entity';
import { Article } from './article/entities/article.entity';
import { RedisModule } from './redis/redis.module';
import { Cron, ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { TaskModule } from './task/task.module';
import { CronJob } from 'cron/dist/job';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: "localhost",
      port: 3306,
      username: "root",
      password: "Cwy17824",
      database: "article_views",
      synchronize: true,
      logging: true,
      entities: [User, Article],
      poolSize: 10,
      connectorPackage: 'mysql2',
      extra: {
        authPlugin: 'sha256_password',
      }
    }),
    UserModule,
    ArticleModule,
    RedisModule,
    TaskModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {

  @Inject(SchedulerRegistry)
  private schedulerRegistry: SchedulerRegistry;

  onApplicationBootstrap() {
    // const timeout = this.schedulerRegistry.getTimeout('timeoutTask');
    // console.log('Timeout task will execute in', timeout._idleTimeout / 1000, 'seconds');

    // const jobs = this.schedulerRegistry.getCronJobs();
    // console.log('Registered cron jobs:', Array.from(jobs.keys()), jobs);

    // const intervals = this.schedulerRegistry.getIntervals();
    // console.log('Registered intervals:', Array.from(intervals.keys()));

    // delete crons
    const crons = this.schedulerRegistry.getCronJobs();
    for (const [name, job] of crons) {
      job.stop();
      this.schedulerRegistry.deleteCronJob(name);
    }

    // delete intervals
    const intervals = this.schedulerRegistry.getIntervals();
    for (const name of intervals) {
      clearInterval(this.schedulerRegistry.getInterval(name));
      this.schedulerRegistry.deleteInterval(name);
    }

    // delete timeouts
    const timeouts = this.schedulerRegistry.getTimeouts();
    for (const name of timeouts) {
      clearTimeout(this.schedulerRegistry.getTimeout(name));
      this.schedulerRegistry.deleteTimeout(name);
    }

    console.log('crons', this.schedulerRegistry.getCronJobs());
    console.log('intervals', this.schedulerRegistry.getIntervals());
    console.log('timeouts', this.schedulerRegistry.getTimeouts());

    // add cron job
    const job = new CronJob('*/5 * * * * *', () => {
      console.log('Cron job executed every 5 seconds at', new Date());
    });
    this.schedulerRegistry.addCronJob('manualCron', job);
    job.start();

    // add interval
    const interval = setInterval(() => {
      console.log('Interval task executed at', new Date());
    }, 10000);
    this.schedulerRegistry.addInterval('manualInterval', interval);

    // add timeout
    const timeout = setTimeout(() => {
      console.log('Timeout task executed at', new Date());
    }, 5000);
    this.schedulerRegistry.addTimeout('manualTimeout', timeout);

    console.log('After adding manual tasks:');
    console.log('crons', this.schedulerRegistry.getCronJobs());
    console.log('intervals', this.schedulerRegistry.getIntervals());
    console.log('timeouts', this.schedulerRegistry.getTimeouts());
  }
}
