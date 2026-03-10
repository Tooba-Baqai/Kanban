import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql, relations } from 'drizzle-orm';

export const boards = sqliteTable('boards', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const boardsRelations = relations(boards, ({ many }) => ({
    tasks: many(tasks),
}));

export const tasks = sqliteTable('tasks', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    boardId: integer('board_id')
        .notNull()
        .references(() => boards.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    status: text('status', { enum: ['Backlog', 'In Progress', 'Done'] })
        .notNull()
        .default('Backlog'),
    priority: text('priority', { enum: ['Low', 'Medium', 'High'] })
        .notNull(),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const tasksRelations = relations(tasks, ({ one }) => ({
    board: one(boards, {
        fields: [tasks.boardId],
        references: [boards.id],
    }),
}));
