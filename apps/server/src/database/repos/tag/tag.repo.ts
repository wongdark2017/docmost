import { Injectable } from '@nestjs/common';
import { InjectKysely } from 'nestjs-kysely';
import { KyselyDB, KyselyTransaction } from '../../types/kysely.types';
import { dbOrTx } from '../../utils';
import {
  InsertableTag,
  Tag,
  UpdatableTag,
} from '@docmost/db/types/entity.types';
import { PaginationOptions } from '@docmost/db/pagination/pagination-options';
import { executeWithPagination } from '@docmost/db/pagination/pagination';

@Injectable()
export class TagRepo {
  constructor(@InjectKysely() private readonly db: KyselyDB) {}

  private baseFields: Array<keyof Tag> = [
    'id',
    'name',
    'color',
    'workspaceId',
    'creatorId',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ];

  async findById(tagId: string, trx?: KyselyTransaction): Promise<Tag> {
    return dbOrTx(this.db, trx)
      .selectFrom('tags')
      .select(this.baseFields)
      .where('id', '=', tagId)
      .where('deletedAt', 'is', null)
      .executeTakeFirst();
  }

  async findByName(
    workspaceId: string,
    name: string,
    trx?: KyselyTransaction,
  ): Promise<Tag> {
    return dbOrTx(this.db, trx)
      .selectFrom('tags')
      .select(this.baseFields)
      .where('workspaceId', '=', workspaceId)
      .where('name', '=', name)
      .where('deletedAt', 'is', null)
      .executeTakeFirst();
  }

  async findByWorkspace(
    workspaceId: string,
    pagination?: PaginationOptions,
    trx?: KyselyTransaction,
  ) {
    const query = dbOrTx(this.db, trx)
      .selectFrom('tags')
      .select(this.baseFields)
      .where('workspaceId', '=', workspaceId)
      .where('deletedAt', 'is', null)
      .orderBy('name', 'asc');

    if (pagination) {
      return executeWithPagination(query, {
        page: pagination.page,
        perPage: pagination.limit,
      });
    }

    return query.execute();
  }

  async insertTag(
    insertableTag: InsertableTag,
    trx?: KyselyTransaction,
  ): Promise<Tag> {
    return dbOrTx(this.db, trx)
      .insertInto('tags')
      .values(insertableTag)
      .returning(this.baseFields)
      .executeTakeFirst();
  }

  async updateTag(
    tagId: string,
    updatableTag: UpdatableTag,
    trx?: KyselyTransaction,
  ) {
    return dbOrTx(this.db, trx)
      .updateTable('tags')
      .set({ ...updatableTag, updatedAt: new Date() })
      .where('id', '=', tagId)
      .returning(this.baseFields)
      .executeTakeFirst();
  }

  async deleteTag(tagId: string, trx?: KyselyTransaction): Promise<void> {
    await dbOrTx(this.db, trx)
      .updateTable('tags')
      .set({ deletedAt: new Date() })
      .where('id', '=', tagId)
      .execute();
  }

  async hardDeleteTag(tagId: string, trx?: KyselyTransaction): Promise<void> {
    await dbOrTx(this.db, trx)
      .deleteFrom('tags')
      .where('id', '=', tagId)
      .execute();
  }

  // 获取页面的所有标签
  async getPageTags(pageId: string, trx?: KyselyTransaction): Promise<Tag[]> {
    return dbOrTx(this.db, trx)
      .selectFrom('tags')
      .innerJoin('pageTags', 'pageTags.tagId', 'tags.id')
      .select(this.baseFields)
      .where('pageTags.pageId', '=', pageId)
      .where('tags.deletedAt', 'is', null)
      .orderBy('tags.name', 'asc')
      .execute();
  }

  // 为页面添加标签
  async addTagToPage(
    pageId: string,
    tagId: string,
    trx?: KyselyTransaction,
  ): Promise<void> {
    await dbOrTx(this.db, trx)
      .insertInto('pageTags')
      .values({
        pageId,
        tagId,
      })
      .onConflict((oc) => oc.columns(['pageId', 'tagId']).doNothing())
      .execute();
  }

  // 从页面移除标签
  async removeTagFromPage(
    pageId: string,
    tagId: string,
    trx?: KyselyTransaction,
  ): Promise<void> {
    await dbOrTx(this.db, trx)
      .deleteFrom('pageTags')
      .where('pageId', '=', pageId)
      .where('tagId', '=', tagId)
      .execute();
  }

  // 移除页面的所有标签
  async removeAllTagsFromPage(
    pageId: string,
    trx?: KyselyTransaction,
  ): Promise<void> {
    await dbOrTx(this.db, trx)
      .deleteFrom('pageTags')
      .where('pageId', '=', pageId)
      .execute();
  }

  // 批量设置页面的标签（先清空再添加）
  async setPageTags(
    pageId: string,
    tagIds: string[],
    trx?: KyselyTransaction,
  ): Promise<void> {
    const db = dbOrTx(this.db, trx);

    // 先删除所有现有标签
    await db.deleteFrom('pageTags').where('pageId', '=', pageId).execute();

    // 如果有新标签，则添加
    if (tagIds.length > 0) {
      await db
        .insertInto('pageTags')
        .values(tagIds.map((tagId) => ({ pageId, tagId })))
        .execute();
    }
  }

  // 获取使用某个标签的所有页面ID
  async getPagesByTag(
    tagId: string,
    trx?: KyselyTransaction,
  ): Promise<string[]> {
    const results = await dbOrTx(this.db, trx)
      .selectFrom('pageTags')
      .select('pageId')
      .where('tagId', '=', tagId)
      .execute();

    return results.map((r) => r.pageId);
  }

  // 获取标签的使用次数
  async getTagUsageCount(
    tagId: string,
    trx?: KyselyTransaction,
  ): Promise<number> {
    const result = await dbOrTx(this.db, trx)
      .selectFrom('pageTags')
      .select((eb) => eb.fn.countAll().as('count'))
      .where('tagId', '=', tagId)
      .executeTakeFirst();

    return Number(result?.count || 0);
  }
}
