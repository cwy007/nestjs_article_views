import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { Article } from './entities/article.entity';

@Injectable()
export class ArticleService {
  @InjectEntityManager()
  private entityManager: EntityManager;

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

  async view(id: number) {
    const article = await this.findOne(id);

    if (article) {
      article.viewCount = (article.viewCount || 0) + 1;
      await this.entityManager.save(Article, article);
      return article;
    }

    throw new NotFoundException(`Article with id ${id} not found`);
  }

  update(id: number, updateArticleDto: UpdateArticleDto) {
    return `This action updates a #${id} article`;
  }

  remove(id: number) {
    return `This action removes a #${id} article`;
  }
}
