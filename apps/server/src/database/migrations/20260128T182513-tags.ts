import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<any>): Promise<void> {
  // 创建 tags 表
  await db.schema
    .createTable('tags')
    .addColumn('id', 'uuid', (col) =>
      col.primaryKey().defaultTo(sql`gen_uuid_v7()`),
    )
    .addColumn('name', 'varchar', (col) => col.notNull())
    .addColumn('color', 'varchar', (col) => col)
    .addColumn('workspace_id', 'uuid', (col) =>
      col.references('workspaces.id').onDelete('cascade').notNull(),
    )
    .addColumn('creator_id', 'uuid', (col) => col.references('users.id'))
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('updated_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addColumn('deleted_at', 'timestamptz', (col) => col)
    .addUniqueConstraint('tags_workspace_id_name_unique', [
      'workspace_id',
      'name',
    ])
    .execute();

  // 创建 page_tags 关联表
  await db.schema
    .createTable('page_tags')
    .addColumn('id', 'uuid', (col) =>
      col.primaryKey().defaultTo(sql`gen_uuid_v7()`),
    )
    .addColumn('page_id', 'uuid', (col) =>
      col.references('pages.id').onDelete('cascade').notNull(),
    )
    .addColumn('tag_id', 'uuid', (col) =>
      col.references('tags.id').onDelete('cascade').notNull(),
    )
    .addColumn('created_at', 'timestamptz', (col) =>
      col.notNull().defaultTo(sql`now()`),
    )
    .addUniqueConstraint('page_tags_page_id_tag_id_unique', [
      'page_id',
      'tag_id',
    ])
    .execute();

  // 为 page_tags 创建索引以提高查询性能
  await db.schema
    .createIndex('page_tags_page_id_idx')
    .on('page_tags')
    .column('page_id')
    .execute();

  await db.schema
    .createIndex('page_tags_tag_id_idx')
    .on('page_tags')
    .column('tag_id')
    .execute();

  // 为 tags 创建索引
  await db.schema
    .createIndex('tags_workspace_id_idx')
    .on('tags')
    .column('workspace_id')
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.dropTable('page_tags').execute();
  await db.schema.dropTable('tags').execute();
}
