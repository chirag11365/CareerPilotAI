import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const prefs = new Schema({ roles: { type: [String], default: [] }, location: { type: String, default: '' }, workMode: { type: String, default: '' }, stipendRange: { type: String, default: '' } }, { _id: false });
const userSchema = new Schema({ name: { type: String, required: true, trim: true }, email: { type: String, required: true, unique: true, lowercase: true, trim: true }, password: { type: String, required: true } }, { timestamps: true });
const profileSchema = new Schema({ userId: { type: Schema.Types.ObjectId, ref: 'User', unique: true, required: true }, skills: { type: [String], default: [] }, projects: { type: [String], default: [] }, experience: { type: [String], default: [] }, education: { type: [String], default: [] }, preferences: { type: prefs, default: () => ({}) }, resumeText: { type: String, default: '' }, embedding: { type: [Number], default: [] } }, { timestamps: true });
const internshipSchema = new Schema({ title: { type: String, required: true }, company: { type: String, required: true }, description: { type: String, default: '' }, skillsRequired: { type: [String], default: [] }, location: { type: String, default: 'Remote' }, applyLink: { type: String, required: true }, source: { type: String, default: 'CareerPilot Catalog' }, deadline: Date, postedDate: Date, embedding: { type: [Number], default: [] } }, { timestamps: true });
internshipSchema.index({ company: 1, title: 1, applyLink: 1 }, { unique: true });
const matchSchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true }, internshipId: { type: Schema.Types.ObjectId, required: true }, score: { type: Number, min: 0, max: 100, default: 0 }, matchedSkills: [String], missingSkills: [String], reason: String }, { timestamps: true });
matchSchema.index({ userId: 1, internshipId: 1 }, { unique: true });
const versionSchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true }, internshipId: { type: Schema.Types.ObjectId, required: true }, content: { type: String, default: '' }, changeSummary: [String], matchedSkills: [String], missingSkills: [String], approved: { type: Boolean, default: false } }, { timestamps: true });
const historySchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true }, label: String, skills: [String], summary: String, topMatches: [{ title: String, company: String, score: Number }], matchCount: { type: Number, default: 0 }, highMatchCount: { type: Number, default: 0 }, resumeVersionCount: { type: Number, default: 0 }, supersededAt: Date }, { timestamps: true });
const applicationSchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true }, internshipId: { type: Schema.Types.ObjectId, required: true }, status: { type: String, enum: ['SAVED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'], default: 'SAVED' }, appliedAt: Date, nextActionDate: Date, notes: { type: String, default: '' } }, { timestamps: true });
applicationSchema.index({ userId: 1, internshipId: 1 }, { unique: true });
const notificationSchema = new Schema({ userId: { type: Schema.Types.ObjectId, required: true }, title: { type: String, required: true }, message: { type: String, required: true }, read: { type: Boolean, default: false } }, { timestamps: true });

export const User = model('User', userSchema);
export const Profile = model('Profile', profileSchema);
export const Internship = model('Internship', internshipSchema);
export const Match = model('Match', matchSchema);
export const ResumeVersion = model('ResumeVersion', versionSchema);
export const ResumeHistory = model('ResumeHistory', historySchema);
export const Application = model('Application', applicationSchema);
export const Notification = model('Notification', notificationSchema);
