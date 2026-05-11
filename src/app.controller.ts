import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { User } from './user/entities/user.entity';
import { Article } from './article/entities/article.entity';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @InjectEntityManager()
  private entityManager: EntityManager;

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('init-data')
  async initData() {
    await this.entityManager.save(User, {
      username: 'foo',
      password: '123456',
    });
    await this.entityManager.save(User, {
      username: 'bar',
      password: '123456',
    });

    await this.entityManager.save(Article, {
      title: '第一篇文章',
      content: '这是第一篇文章的内容',
    });
    await this.entityManager.save(Article, {
      title: '第二篇文章',
      content: '这是第二篇文章的内容',
    });

    return '数据初始化成功';
  }
}
