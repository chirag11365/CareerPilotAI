import { randomUUID } from 'node:crypto';

const collections = ['users', 'profiles', 'internships', 'matches', 'resumeVersions', 'resumeHistory', 'applications', 'notifications'];
export const memoryStore = Object.fromEntries(collections.map((name) => [name, []]));

const copy = (value) => structuredClone(value);
const matches = (doc, filter = {}) => Object.entries(filter).every(([key, val]) => String(doc[key]) === String(val));

export const memoryRepository = Object.fromEntries(collections.map((name) => [name, {
  async getAll(filter = {}) { return copy(memoryStore[name].filter((doc) => matches(doc, filter))); },
  async getOne(filter = {}) { const doc = memoryStore[name].find((item) => matches(item, filter)); return doc ? copy(doc) : null; },
  async getById(id) { const doc = memoryStore[name].find((item) => String(item._id) === String(id)); return doc ? copy(doc) : null; },
  async create(data) { const now = new Date().toISOString(); const doc = { _id: randomUUID(), createdAt: now, updatedAt: now, ...copy(data) }; memoryStore[name].push(doc); return copy(doc); },
  async updateById(id, patch) { const i = memoryStore[name].findIndex((item) => String(item._id) === String(id)); if (i < 0) return null; Object.assign(memoryStore[name][i], copy(patch), { updatedAt: new Date().toISOString() }); return copy(memoryStore[name][i]); },
  async upsert(filter, createData, updateData) { let doc = await this.getOne(filter); if (!doc) return this.create({ ...createData, ...filter }); return this.updateById(doc._id, updateData); },
  async deleteWhere(filter) { const before = memoryStore[name].length; memoryStore[name] = memoryStore[name].filter((doc) => !matches(doc, filter)); return before - memoryStore[name].length; },
  async deleteById(id) { const before = memoryStore[name].length; memoryStore[name] = memoryStore[name].filter((doc) => String(doc._id) !== String(id)); return before !== memoryStore[name].length; },
}]));
