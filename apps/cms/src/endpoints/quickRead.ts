import type { Endpoint, PayloadRequest } from 'payload'

import { hasRole } from '../access'
import { htmlToText } from '../utilities/text'

/**
 * Quick Read generation (admins and editors). Runs on the CMS server with ANTHROPIC_API_KEY,
 * which lives only in the Amplify environment.
 *
 *   GET  /api/quick-read                 a small page with the buttons below
 *   GET  /api/quick-read/state           how many articles have / don't have a Quick Read; recent batches
 *   POST /api/quick-read/submit          { limit?, force? }  sends articles to Claude's Message Batches API (half price)
 *   POST /api/quick-read/apply           { batch, offset? }  saves finished results, 50 at a time
 *
 * The article text is never changed. Claude writes 3 short points from the article only, and may
 * suggest a pull quote, key figures, section headings (only for articles without any) and short
 * "In this article" labels. Every quote, figure and heading anchor is checked against the article
 * text here and dropped if it isn't there word for word; the website checks again when it renders.
 * Results are saved as "not reviewed" so an editor can approve or edit them in the AI & layout tab.
 */

const API = 'https://api.anthropic.com/v1'
const MODEL = () => process.env.QUICKREAD_MODEL || 'claude-sonnet-5-5'
const KEY = () => process.env.ANTHROPIC_API_KEY || ''
const MAX_CHARS = 24000

const staff = (req: PayloadRequest) => hasRole(req.user as never, 'admin', 'editor')
const deny = () => Response.json({ error: 'Log in to the CMS as an admin or editor first.' }, { status: 403 })
const headers = () => ({ 'x-api-key': KEY(), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' })

/* ---------------------------------------------------------------- article text */
const lexicalText = (node: any): string => {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  const kids = Array.isArray(node.children) ? node.children.map(lexicalText) : []
  const block = ['paragraph', 'heading', 'listitem', 'quote'].includes(node.type)
  return kids.join('') + (block ? '\n\n' : '')
}
export const articleText = (p: any): string => {
  const t = p.legacyHtml ? htmlToText(String(p.legacyHtml).replace(/<\/(p|h\d|li|blockquote)>/gi, '$&\n\n')) : lexicalText(p.content?.root)
  return String(t || '').replace(/\n{3,}/g, '\n\n').trim()
}
const headingsIn = (p: any): string[] => {
  if (p.legacyHtml) return [...String(p.legacyHtml).matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)].map((m) => htmlToText(m[1]).trim()).filter(Boolean)
  const out: string[] = []
  const walk = (n: any) => {
    if (!n) return
    if (n.type === 'heading') out.push(lexicalText(n).trim())
    ;(n.children || []).forEach(walk)
  }
  walk(p.content?.root)
  return out.filter(Boolean)
}
const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')

/* ---------------------------------------------------------------- prompt */
const SYSTEM = `You prepare reading aids for articles in Startup Growth Magazine (CanadianSME Media Group), read by founders of startups and scaleups, investors and business owners.
Never rewrite, correct or add to the article. Use only facts stated in the article.
Reply with one JSON object and nothing else:
{"points": [3 short sentences, each under 30 words, the most useful takeaways for a small business owner, plain Canadian English],
 "pullQuote": "one striking sentence copied word for word from the article, or empty string",
 "keyFigures": [up to 3 {"value": "a number exactly as written in the article, e.g. 71.7% or $27.6 billion", "label": "under 10 words saying what it measures"}],
 "sections": [only if the article has NO subheadings and is over 500 words: 3 to 5 {"heading": "2 to 6 word heading", "before": "the first 10 words of the paragraph it goes above, copied exactly"}; otherwise []],
 "tocLabels": [for existing subheadings longer than 6 words: {"heading": "the subheading copied exactly", "label": "2 to 5 word label"}]}
Interviews: points summarise what the interviewee said; never invent quotes.`

const userMessage = (p: any, text: string, heads: string[]) =>
  `Title: ${p.title}\nExisting subheadings: ${heads.length ? heads.map((h) => `"${h}"`).join('; ') : 'none'}\n\nArticle:\n${text.slice(0, MAX_CHARS)}`

/* ---------------------------------------------------------------- validation */
const clean = (raw: any, p: any) => {
  const text = articleText(p)
  const body = norm(text)
  const bodyKey = key(text)
  const heads = headingsIn(p)
  const points = (Array.isArray(raw?.points) ? raw.points : [])
    .map((x: any) => String(x || '').trim())
    .filter((x: string) => x.length > 10 && x.length <= 320)
    .slice(0, 4)
  if (points.length < 2) return null
  const pull = String(raw?.pullQuote || '').trim()
  const pullOk = pull.length >= 40 && pull.length <= 320 && body.includes(norm(pull))
  const figures = (Array.isArray(raw?.keyFigures) ? raw.keyFigures : [])
    .map((f: any) => ({ value: String(f?.value || '').trim(), label: String(f?.label || '').trim() }))
    .filter((f: any) => f.value && f.label && /\d/.test(f.value) && body.includes(norm(f.value)))
    .slice(0, 3)
  const sections = heads.length
    ? []
    : (Array.isArray(raw?.sections) ? raw.sections : [])
        .map((s: any) => ({ heading: String(s?.heading || '').trim(), before: String(s?.before || '').trim() }))
        .filter((s: any) => s.heading && key(s.before).length >= 15 && bodyKey.includes(key(s.before)))
        .slice(0, 6)
  const headKeys = heads.map(key)
  const tocLabels = (Array.isArray(raw?.tocLabels) ? raw.tocLabels : [])
    .map((t: any) => ({ heading: String(t?.heading || '').trim(), label: String(t?.label || '').trim() }))
    .filter((t: any) => t.heading && t.label && t.label.length <= 40 && headKeys.includes(key(t.heading)))
  return {
    quickRead: { points: points.map((x: string) => ({ text: x })), reviewed: false, generatedAt: new Date().toISOString() },
    pullQuote: pullOk ? pull : null,
    keyFigures: figures,
    sections,
    tocLabels,
  }
}

const parseJson = (s: string) => {
  const m = s.match(/\{[\s\S]*\}/)
  if (m) {
    try {
      return JSON.parse(m[0])
    } catch {
      /* fall through to the rescue below */
    }
  }
  // A reply cut off by the length limit (or with a bad character later on) still starts with the
  // summary points, which are what Quick Read needs. Keep those; the optional extras are dropped.
  const start = s.search(/"points"\s*:\s*\[/)
  if (start < 0) return null
  const open = s.indexOf('[', start)
  let end = -1
  let inStr = false
  for (let i = open, depth = 0; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      if (ch === '\\') i++
      else if (ch === '"') inStr = false
    } else if (ch === '"') inStr = true
    else if (ch === '[') depth++
    else if (ch === ']' && --depth === 0) {
      end = i
      break
    }
  }
  if (end < 0) return null
  try {
    const points = JSON.parse(s.slice(open, end + 1))
    return Array.isArray(points) ? { points, pullQuote: '', keyFigures: [], sections: [], tocLabels: [] } : null
  } catch {
    return null
  }
}

/* ---------------------------------------------------------------- data */
const hasQuickRead = (p: any) => Boolean(p?.extras?.quickRead?.points?.length)

const findCandidates = async (req: PayloadRequest, limit: number, force: boolean) => {
  const res = await req.payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-publishedAt',
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { title: true, legacyHtml: true, content: true, extras: true, hideListen: true } as any,
  })
  const docs = (res.docs as any[]).filter((p) => (force || !hasQuickRead(p)) && articleText(p).split(/\s+/).length >= 80)
  return docs.slice(0, limit)
}

/* ---------------------------------------------------------------- endpoints */
const state: Endpoint = {
  path: '/quick-read/state',
  method: 'get',
  handler: async (req) => {
    if (!staff(req)) return deny()
    const all = await req.payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      limit: 0,
      pagination: false,
      depth: 0,
      overrideAccess: true,
      select: { extras: true } as any,
    })
    const docs = all.docs as any[]
    const done = docs.filter(hasQuickRead).length
    let batches: any[] = []
    if (KEY()) {
      const r = await fetch(`${API}/messages/batches?limit=10`, { headers: headers() }).catch(() => null)
      if (r?.ok) batches = ((await r.json()) as any).data || []
    }
    return Response.json({
      keySet: Boolean(KEY()),
      model: MODEL(),
      articles: docs.length,
      withQuickRead: done,
      without: docs.length - done,
      batches: batches.map((b) => ({ id: b.id, status: b.processing_status, counts: b.request_counts, created: b.created_at })),
    })
  },
}

const submit: Endpoint = {
  path: '/quick-read/submit',
  method: 'post',
  handler: async (req) => {
    if (!staff(req)) return deny()
    if (!KEY()) return Response.json({ error: 'ANTHROPIC_API_KEY is not set on this server.' }, { status: 400 })
    let body: any = {}
    try {
      body = (await req.json?.()) ?? {}
    } catch {
      body = {}
    }
    const limit = Math.min(2000, Math.max(1, Number(body.limit) || 500))
    const posts = await findCandidates(req, limit, Boolean(body.force))
    if (!posts.length) return Response.json({ submitted: 0, message: 'Every published article already has a Quick Read.' })
    const requests = posts.map((p) => ({
      custom_id: `post-${p.id}`,
      params: {
        model: MODEL(),
        max_tokens: 3000,
        // Sonnet 5.5 thinks before answering by default, and that counts against max_tokens (the first
        // test batch was cut off mid-answer). This short task needs no up-front thinking.
        ...(/^claude-sonnet-5/.test(MODEL()) ? { thinking: { type: 'between_tools' } } : {}),
        system: SYSTEM,
        messages: [{ role: 'user', content: userMessage(p, articleText(p), headingsIn(p)) }],
      },
    }))
    const r = await fetch(`${API}/messages/batches`, { method: 'POST', headers: headers(), body: JSON.stringify({ requests }) })
    const data: any = await r.json().catch(() => ({}))
    if (!r.ok) return Response.json({ error: data?.error?.message || `Claude API ${r.status}` }, { status: 502 })
    return Response.json({ submitted: posts.length, batch: data.id, status: data.processing_status })
  },
}

const apply: Endpoint = {
  path: '/quick-read/apply',
  method: 'post',
  handler: async (req) => {
    if (!staff(req)) return deny()
    let body: any = {}
    try {
      body = (await req.json?.()) ?? {}
    } catch {
      body = {}
    }
    const batch = String(body.batch || '')
    if (!/^[\w-]+$/.test(batch)) return Response.json({ error: 'Missing batch id' }, { status: 400 })
    const offset = Math.max(0, Number(body.offset) || 0)
    const info: any = await fetch(`${API}/messages/batches/${batch}`, { headers: headers() }).then((r) => r.json())
    if (info?.processing_status !== 'ended') return Response.json({ status: info?.processing_status || 'unknown', counts: info?.request_counts })
    const jsonl = await fetch(info.results_url, { headers: headers() }).then((r) => r.text())
    const lines = jsonl.split('\n').filter(Boolean)
    const slice = lines.slice(offset, offset + 50)
    let saved = 0
    let skipped = 0
    const problems: { id: string; reason: string }[] = []
    for (const line of slice) {
      let pid = ''
      try {
        const row = JSON.parse(line)
        const id = String(row.custom_id || '').replace(/^post-/, '')
        pid = id
        if (row.result?.type !== 'succeeded' || !id) {
          skipped++
          problems.push({ id, reason: `result ${row.result?.type}` })
          continue
        }
        const text = (row.result.message?.content || []).map((c: any) => c.text || '').join('')
        const post: any = await req.payload.findByID({ collection: 'posts', id, depth: 0, overrideAccess: true, draft: false })
        const parsed = parseJson(text)
        const extras = clean(parsed, post)
        if (!extras) {
          skipped++
          problems.push({ id, reason: `${parsed ? 'fewer than 2 usable points' : 'not JSON'} (stop: ${row.result.message?.stop_reason}) …${text.slice(-60)}` })
          continue
        }
        // Keep anything an editor already reviewed; fill only what's empty unless it was AI-made.
        const prev = post.extras || {}
        const keepPrev = prev.quickRead?.reviewed
        await req.payload.update({
          collection: 'posts',
          id,
          depth: 0,
          overrideAccess: true,
          context: { quickRead: true },
          data: {
            _status: post._status,
            extras: keepPrev
              ? prev
              : {
                  ...prev,
                  quickRead: extras.quickRead,
                  pullQuote: prev.pullQuote || extras.pullQuote,
                  keyFigures: prev.keyFigures?.length ? prev.keyFigures : extras.keyFigures,
                  sections: prev.sections?.length ? prev.sections : extras.sections,
                  tocLabels: prev.tocLabels?.length ? prev.tocLabels : extras.tocLabels,
                },
          } as any,
        })
        saved++
      } catch (err) {
        skipped++
        const e = err as Error & { data?: any }
        const detail = e.data?.errors ? JSON.stringify(e.data.errors).slice(0, 300) : ''
        problems.push({ id: pid, reason: `${e.message}${detail ? ` ${detail}` : ''}`.slice(0, 400) })
        req.payload.logger.warn(`Quick Read apply: ${e.message}`)
      }
    }
    const next = offset + slice.length
    return Response.json({ status: 'ended', total: lines.length, saved, skipped, problems: problems.slice(0, 10), next: next < lines.length ? next : null })
  },
}

const panel: Endpoint = {
  path: '/quick-read',
  method: 'get',
  handler: async (req) => {
    const html = staff(req)
      ? PANEL
      : `<!doctype html><meta charset="utf-8"><title>Quick Read</title><body style="font:16px/1.5 system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px"><h1 style="font-size:22px">Log in first</h1><p><a href="/admin">Log in to the CMS</a> as an admin or editor, then open this page again.</p></body>`
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
  },
}

const PANEL = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quick Read · CanadianSME CMS</title>
<style>body{font:15px/1.55 system-ui,-apple-system,Segoe UI,sans-serif;color:#14181d;background:#f4f6f8;margin:0}main{max-width:760px;margin:40px auto;padding:0 20px}
h1{font-size:24px;margin:0 0 4px;color:#002364}p.s{color:#5a6470;margin:0 0 24px}.card{background:#fff;border:1px solid #e4e7ec;border-radius:12px;padding:20px;margin-bottom:16px}
.n{display:flex;gap:24px;flex-wrap:wrap}.n b{display:block;font-size:26px;color:#002364}button{font:600 14px system-ui;padding:10px 16px;border-radius:8px;border:0;background:#d71920;color:#fff;cursor:pointer}
button.alt{background:#004fb8}button:disabled{opacity:.5;cursor:default}label{font-size:14px}input{font:14px system-ui;width:80px;padding:6px;margin:0 8px}table{width:100%;border-collapse:collapse;font-size:13.5px}
td,th{text-align:left;padding:8px 6px;border-bottom:1px solid #eef0f3}#log{white-space:pre-wrap;font:12.5px ui-monospace,monospace;color:#344054;max-height:240px;overflow:auto}</style>
<main><h1>Quick Read</h1><p class="s">AI summaries for published articles. Sent to Claude in batches at half price; results arrive within minutes to a few hours. The article text is never changed; every result is saved as "not reviewed".</p>
<div class="card n" id="nums">Loading…</div>
<div class="card"><label>Articles to send<input id="lim" type="number" value="500" min="1" max="2000"></label><button id="go">Generate for articles without a Quick Read</button></div>
<div class="card"><b>Recent batches</b><table id="bt"><thead><tr><th>Batch</th><th>Status</th><th>Done / errors</th><th></th></tr></thead><tbody></tbody></table></div>
<div class="card"><b>Log</b><div id="log"></div></div></main>
<script>
const $=s=>document.querySelector(s),log=t=>{$('#log').textContent=new Date().toLocaleTimeString()+'  '+t+'\\n'+$('#log').textContent};
const post=(u,b)=>fetch(u,{method:'POST',credentials:'include',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(r=>r.json());
async function load(){const s=await fetch('/api/quick-read/state',{credentials:'include'}).then(r=>r.json());
if(s.error){$('#nums').textContent=s.error;return}
$('#nums').innerHTML='<div><b>'+s.articles+'</b>published articles</div><div><b>'+s.withQuickRead+'</b>with Quick Read</div><div><b>'+s.without+'</b>without</div><div><b>'+(s.keySet?'Ready':'No key')+'</b>'+s.model+'</div>';
$('#go').disabled=!s.keySet||!s.without;
$('#bt tbody').innerHTML=(s.batches||[]).map(b=>'<tr><td>'+b.id.slice(-10)+'</td><td>'+b.status+'</td><td>'+((b.counts&&b.counts.succeeded)||0)+' / '+((b.counts&&b.counts.errored)||0)+'</td><td>'+(b.status==='ended'?'<button class="alt" data-b="'+b.id+'">Apply results</button>':'')+'</td></tr>').join('')||'<tr><td colspan=4>None yet</td></tr>'}
$('#go').onclick=async()=>{$('#go').disabled=true;log('Sending…');const r=await post('/api/quick-read/submit',{limit:+$('#lim').value});log(r.error||('Sent '+r.submitted+' articles. Batch '+(r.batch||'')+' — status: '+(r.status||r.message)));load()};
document.addEventListener('click',async e=>{const b=e.target.closest('button[data-b]');if(!b)return;b.disabled=true;let off=0,tot=0,sv=0,sk=0;
for(;;){const r=await post('/api/quick-read/apply',{batch:b.dataset.b,offset:off});if(r.error||r.status!=='ended'){log(r.error||('Not finished yet: '+r.status));break}
sv+=r.saved;sk+=r.skipped;tot=r.total;log('Saved '+sv+' of '+tot+(sk?' ('+sk+' skipped)':''));if(r.next==null)break;off=r.next}
log('Done.');load()});
load();setInterval(load,60000);
</script></html>`

export const quickReadEndpoints: Endpoint[] = [panel, state, submit, apply]
