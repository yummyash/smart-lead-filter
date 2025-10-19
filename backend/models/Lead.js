const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  url: { type: String, required: true, index: true },
  title: String,
  description: String,
  emails: [String],
  socials: [String],
  keywords: [String],
  text_snippet: String,
  score: { type: Number, default: 0 },
  tags: [String],
  createdAt: { type: Date, default: Date.now }
});

LeadSchema.index({ url: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Lead', LeadSchema);
