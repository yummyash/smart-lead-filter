const axios = require('axios');
const cheerio = require('cheerio');
const validator = require('validator');
const Lead = require('../models/Lead');
const { scoreLead } = require('../utils/scorer');

function extractEmails(text) {
  if (!text) return [];
  // basic regex to find emails
  const re = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}/g;
  const matches = text.match(re) || [];
  // validate and dedupe
  const valid = Array.from(new Set(matches)).filter(e => validator.isEmail(e));
  return valid;
}

function extractSocials($) {
  const socials = new Set();
  $('a[href]').each((i, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    const lower = href.toLowerCase();
    if (lower.includes('linkedin.com')) socials.add(href);
    if (lower.includes('twitter.com')) socials.add(href);
    if (lower.includes('facebook.com')) socials.add(href);
    if (lower.includes('github.com')) socials.add(href);
  });
  return Array.from(socials);
}

function extractVisibleText($) {
  // get main content
  const bodyText = $('body').text() || '';
  // trim whitespace and limit length
  return bodyText.replace(/\s+/g, ' ').trim().slice(0, 5000);
}

async function scrapeAndSave(req, res) {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'url is required in body' });

    // fetch page
    const response = await axios.get(url, { timeout: 10000, headers: { 'User-Agent': 'SmartLeadBot/1.0' } });
    const html = response.data;
    const $ = cheerio.load(html);

    const title = $('title').first().text() || '';
    const description = $('meta[name="description"]').attr('content') || $('meta[property="og:description"]').attr('content') || '';
    const visibleText = extractVisibleText($);

    const emails = extractEmails(html + ' ' + visibleText);
    const socials = extractSocials($);

    // naive keywords: take top words from meta keywords or word frequency (simple)
    let keywords = [];
    const metaKeywords = $('meta[name="keywords"]').attr('content');
    if (metaKeywords) keywords = metaKeywords.split(',').map(k => k.trim()).filter(Boolean);
    // fallback: pick highly repeated words (simple heuristic)
    if (keywords.length === 0) {
      const freq = {};
      visibleText.split(/\W+/).forEach(w => {
        const lw = w.toLowerCase();
        if (lw.length > 3) freq[lw] = (freq[lw] || 0) + 1;
      });
      keywords = Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0]);
    }

    const snippet = visibleText.slice(0, 1500);
    const scored = scoreLead({ title, description, text: visibleText, emails, socials });

    const leadObj = {
      url, title, description, emails, socials, keywords, text_snippet: snippet, score: scored.score, tags: scored.tags
    };

    // upsert to avoid duplicates
    const lead = await Lead.findOneAndUpdate({ url }, leadObj, { upsert: true, new: true, setDefaultsOnInsert: true });

    return res.json({ success: true, lead, hits: scored.hits });
  } catch (err) {
    console.error('scrape error', err.message);
    return res.status(500).json({ error: 'Failed to scrape URL', details: err.message });
  }
}

async function getLeads(req, res) {
  try {
    const leads = await Lead.find().sort({ score: -1, createdAt: -1 }).limit(200);
    res.json({ leads });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteLead(req, res) {
  try {
    const id = req.params.id;
    await Lead.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { scrapeAndSave, getLeads, deleteLead };
