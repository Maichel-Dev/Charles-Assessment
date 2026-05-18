import { storage } from '../lib/storage'

export abstract class BaseRepository<T extends { id: string }> {
  constructor(protected readonly storageKey: string) {}

  protected async readAll(): Promise<T[]> {
    const data = await storage.getItem<T[]>(this.storageKey)
    return data ?? []
  }

  protected async writeAll(items: T[]): Promise<void> {
    await storage.setItem(this.storageKey, items)
  }

  async getById(id: string): Promise<T | null> {
    const items = await this.readAll()
    return items.find((item) => item.id === id) ?? null
  }

  async getAll(): Promise<T[]> {
    return this.readAll()
  }

  async create(item: T): Promise<T> {
    const items = await this.readAll()
    items.push(item)
    await this.writeAll(items)
    return item
  }

  async update(id: string, updates: Partial<T>): Promise<T | null> {
    const items = await this.readAll()
    const index = items.findIndex((item) => item.id === id)
    if (index === -1) return null
    items[index] = { ...items[index], ...updates }
    await this.writeAll(items)
    return items[index]
  }

  async delete(id: string): Promise<boolean> {
    const items = await this.readAll()
    const filtered = items.filter((item) => item.id !== id)
    if (filtered.length === items.length) return false
    await this.writeAll(filtered)
    return true
  }
}
