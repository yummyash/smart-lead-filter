const API = (location.hostname === 'localhost' || location.hostname === '') ? 'http://localhost:4000' : '';

document.getElementById('scrapeBtn').addEventListener('click', async () => {
  const url = document.getElementById('url').value.trim();
  if (!url) return alert('Please enter a URL');
  setStatus('Scraping... (may take a few seconds)');
  try {
    const res = await fetch(`${API}/api/leads/scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed');
    setStatus('Scraped & saved. Refreshing list...');
    await loadLeads();
  } catch (err) {
    setStatus('Error: ' + err.message);
  }
});

document.getElementById('refreshBtn').addEventListener('click', loadLeads);

async function loadLeads() {
  setStatus('Loading leads...');
  try {
    const res = await fetch(`${API}/api/leads`);
    const data = await res.json();
    const container = document.getElementById('leads');
    container.innerHTML = '';
    if (!data.leads || data.leads.length === 0) {
      setStatus('No leads yet. Scrape one!');
      return;
    }
    setStatus('');
    for (const lead of data.leads) {
      const el = document.createElement('div');
      el.className = 'card lead';
      el.innerHTML = `
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="font-weight:700">${lead.title || '(no title)'}</div>
            <div class="tag">${lead.tags && lead.tags[0] ? lead.tags[0] : 'No tag'}</div>
            <div class="muted">Score: ${lead.score}</div>
          </div>
          <div class="muted" style="margin-top:6px">${lead.url}</div>
          <div style="margin-top:6px">${lead.description ? lead.description.slice(0,140) : lead.text_snippet.slice(0,140)}</div>
        </div>
        <div style="width:160px;text-align:right">
          <div class="muted">Emails:</div>
          <div>${lead.emails && lead.emails.length>0 ? lead.emails.join('<br/>') : '<span class="muted">none</span>'}</div>
        </div>
      `;
      container.appendChild(el);
    }
  } catch (err) {
    setStatus('Error loading leads: ' + err.message);
  }
}

function setStatus(s) {
  document.getElementById('status').innerText = s || '';
}

// initial load
loadLeads();
