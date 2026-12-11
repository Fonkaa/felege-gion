import { Injectable, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class CmsService implements OnModuleInit {
  private pool: Pool;

  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    const useSsl = Boolean(
      dbUrl && !dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1')
    );

    this.pool = new Pool({
      connectionString: dbUrl,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
    });
  }

  async onModuleInit() {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS cms_pages (
        page VARCHAR(100) PRIMARY KEY,
        content TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
  }

  async savePageContent(page: string, content: string) {
    await this.onModuleInit();
    const query = `
      INSERT INTO cms_pages (page, content, updated_at)
      VALUES ($1, $2, NOW())
      ON CONFLICT (page)
      DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()
      RETURNING *;
    `;
    const result = await this.pool.query(query, [page, content ?? '']);
    return { success: true, data: result.rows[0], content: result.rows[0]?.content ?? '' };
  }

  async getPageContent(page: string) {
    await this.onModuleInit();
    const query = `SELECT content FROM cms_pages WHERE page = $1;`;
    const result = await this.pool.query(query, [page]);
    if (result.rows.length > 0) {
      return { success: true, content: result.rows[0].content };
    }
    return { success: true, content: `No content configured yet for ${page}.` };
  }
}