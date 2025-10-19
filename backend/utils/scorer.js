/**
 * Basic heuristic scorer for lead quality.
 * Input: an object with extracted fields.
 * Output: { score: number, tags: [] }
 *
 * Weights (example):
 * - keyword hits (industry / buying signals): up to 50 points
 * - presence of contact email: 20 points
 * - presence of social/linkedin: 10 points
 * - product / pricing / demo signals: 20 points
 *
 * Score normalized to 0-100.
 */

const KEYWORDS = {
  high: ['saas', 'cloud', 'pricing', 'demo', 'product', 'platform', 'enterprise', 'subscribe', 'sign up', 'pricing page', 'try', 'free trial'],
  medium: ['startup', 'team', 'customers', 'client', 'integration', 'api'],
  low: ['blog', 'careers', 'contact', 'about']
};

function countKeywordHits(text) {
  if (!text) return { high: 0, medium: 0, low: 0 };
  const normalized = text.toLowerCase();
  const counts = { high: 0, medium: 0, low: 0 };
  for (const kw of KEYWORDS.high) if (normalized.includes(kw)) counts.high++;
  for (const kw of KEYWORDS.medium) if (normalized.includes(kw)) counts.medium++;
  for (const kw of KEYWORDS.low) if (normalized.includes(kw)) counts.low++;
  return counts;
}

function scoreLead({ title = '', description = '', text = '', emails = [], socials = [] }) {
  const textToScan = [title, description, text].join(' ');
  const hits = countKeywordHits(textToScan);

  let score = 0;
  // keyword scoring
  score += Math.min(30, hits.high * 8);    // high keyword -> up to 30
  score += Math.min(20, hits.medium * 4);  // medium -> up to 20
  // emails
  if (emails && emails.length > 0) score += 20;
  // socials / linkedin
  if (socials && socials.length > 0) score += 10;
  // product signals (if title/desc contains 'demo' or 'pricing')
  if (/demo|pricing|free trial|sign up|subscribe|try/.test(textToScan.toLowerCase())) score += 20;

  // cap at 100
  score = Math.min(100, Math.round(score));

  // tags
  const tags = [];
  if (score >= 75) tags.push('High Potential');
  else if (score >= 45) tags.push('Medium Potential');
  else tags.push('Low Potential');

  if (hits.high > 0) tags.push('Has Product Signals');
  if (emails && emails.length > 0) tags.push('Has Contact');

  return { score, tags, hits };
}

module.exports = { scoreLead };
