import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { Article } from './entities/article.entity';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class ArticleService {
  @InjectEntityManager()
  private entityManager: EntityManager;

  @Inject(RedisService)
  private redisService: RedisService;

  create(createArticleDto: CreateArticleDto) {
    return 'This action adds a new article';
  }

  findAll() {
    return this.entityManager.find(Article);
  }

  async findOne(id: number) {
    return await this.entityManager.findOne(Article, {
      where: { id },
    });
  }

  async view(id: number, userId: number) {
    const res = await this.redisService.hashGet(`article:${id}:views`);

    if (res.viewCount === undefined) {
      const article = await this.findOne(id);

      if (article) {
        article.viewCount = (article.viewCount || 0) + 1;
        await this.entityManager.update(
          Article,
          { id: article.id },
          { viewCount: article.viewCount },
        );

        await this.redisService.hashSet(`article:${id}:views`, {
          viewCount: article.viewCount || 0,
          likeCount: article.likeCount || 0,
          collectCount: article.collectCount || 0,
        });

        return article.viewCount;
      }
      throw new NotFoundException('文章不存在');
    } else {
      const cacheKey = `article_${id}_user_${userId}_flag`;
      const flag = await this.redisService.get(cacheKey);
      if (!flag) {
        await this.redisService.hashSet(`article:${id}:views`, {
          ...res,
          viewCount: Number(res.viewCount) + 1,
        });
        await this.redisService.set(cacheKey, '1', 8);
      }
      return Number(res.viewCount) + 1;
    }
  }

  async flushRedisToDb() {
    const keys = await this.redisService.keys('article:*:views');
    console.log('keys', keys);

    for (let key of keys) {
      const id = key.split(':')[1];
      const res = await this.redisService.hashGet(key);
      console.log('res', res);

      await this.entityManager.update(
        Article,
        { id },
        {
          viewCount: Number(res.viewCount) || 0,
          likeCount: Number(res.likeCount) || 0,
          collectCount: Number(res.collectCount) || 0,
        },
      );
    }
  }

  update(id: number, updateArticleDto: UpdateArticleDto) {
    return `This action updates a #${id} article`;
  }

  remove(id: number) {
    return `This action removes a #${id} article`;
  }
}
