import mongoose from 'mongoose';
import * as models from '../models/index.js';
import { memoryRepository } from './memoryStore.js';
import { dbState } from '../config/db.js';

const names = { users: 'User', profiles: 'Profile', internships: 'Internship', matches: 'Match', resumeVersions: 'ResumeVersion', resumeHistory: 'ResumeHistory', applications: 'Application', notifications: 'Notification' };
export function repository(collection) {
  if (dbState.mode !== 'mongo' || mongoose.connection.readyState !== 1) return memoryRepository[collection];
  const Model = models[names[collection]];
  return {
    getAll: (filter = {}) => Model.find(filter).lean(),
    getOne: (filter = {}) => Model.findOne(filter).lean(),
    getById: (id) => Model.findById(id).lean(),
    create: async (data) => (await Model.create(data)).toObject(),
    updateById: async (id, patch) => Model.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean(),
    upsert: async (filter, createData, updateData) => {
      const insertOnly = Object.fromEntries(Object.entries(createData).filter(([key]) => !(key in updateData)));
      return Model.findOneAndUpdate(filter, { $setOnInsert: insertOnly, $set: updateData }, { upsert: true, new: true, runValidators: true }).lean();
    },
    deleteWhere: (filter) => Model.deleteMany(filter).then((result) => result.deletedCount),
    deleteById: (id) => Model.findByIdAndDelete(id).lean(),
  };
}
