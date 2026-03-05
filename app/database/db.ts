// database/db.ts
import * as SQLite from "expo-sqlite";

export type Todo = {
  id: number;
  name: string;
  quantity: string;
  note: string;
  is_completed: 0 | 1;
  created_at: string;
};

export type TodoInput = {
  name: string;
  quantity?: string;
  note?: string;
};

export type TodoUpdate = {
  id: number;
  name: string;
  quantity: string;
  note: string;
};

const DB_NAME = "shopping_todo.db";

export const openDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  return db;
};

export const initDatabase = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity TEXT DEFAULT '1',
      note TEXT DEFAULT '',
      is_completed INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );
  `);
};

export const getAllTodos = async (db: SQLite.SQLiteDatabase): Promise<Todo[]> => {
  return await db.getAllAsync<Todo>(
    "SELECT * FROM todos ORDER BY is_completed ASC, created_at DESC"
  );
};

export const insertTodo = async (
  db: SQLite.SQLiteDatabase,
  { name, quantity, note }: TodoInput
): Promise<number> => {
  const result = await db.runAsync(
    "INSERT INTO todos (name, quantity, note) VALUES (?, ?, ?)",
    [name, quantity ?? "1", note ?? ""]
  );
  return result.lastInsertRowId;
};

export const updateTodoStatus = async (
  db: SQLite.SQLiteDatabase,
  id: number,
  isCompleted: boolean
): Promise<void> => {
  await db.runAsync("UPDATE todos SET is_completed = ? WHERE id = ?", [
    isCompleted ? 1 : 0,
    id,
  ]);
};

export const updateTodo = async (
  db: SQLite.SQLiteDatabase,
  { id, name, quantity, note }: TodoUpdate
): Promise<void> => {
  await db.runAsync(
    "UPDATE todos SET name = ?, quantity = ?, note = ? WHERE id = ?",
    [name, quantity ?? "1", note ?? "", id]
  );
};

export const deleteTodo = async (
  db: SQLite.SQLiteDatabase,
  id: number
): Promise<void> => {
  await db.runAsync("DELETE FROM todos WHERE id = ?", [id]);
};

export const deleteCompletedTodos = async (
  db: SQLite.SQLiteDatabase
): Promise<void> => {
  await db.runAsync("DELETE FROM todos WHERE is_completed = 1");
};