export function buildHTML({ guild, ticket, messages, meta }) {
  const rows = messages
    .map((m) => {
      const att = m.attachments ? JSON.parse(m.attachments) : [];
      const files = att
        .map((a) => `<a href="${a.url}" target="_blank">${a.name}</a>`)
        .join(' ');
      const safe = (m.content || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `
      <div class="msg">
        <img class="avatar" src="${m.author_avatar || ''}" />
        <div class="body">
          <div class="meta"><span class="author">${m.author_tag}</span>
            <span class="time">${new Date(m.created_at * 1000).toUTCString()}</span></div>
          <div class="content">${safe}</div>
          ${files ? `<div class="files">${files}</div>` : ''}
        </div>
      </div>`;
    })
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Ticket #${ticket.number} — ${guild.name}</title>
<style>
 body{background:#080808;color:#fff;font-family:Inter,Segoe UI,Arial,sans-serif;margin:0;padding:40px}
 .header{background:linear-gradient(135deg,#0f0d1f,#080810);border:1px solid #29283E;border-radius:16px;padding:28px;margin-bottom:24px}
 .header h1{margin:0;color:#A7A2FF}
 .meta-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:12px;color:#85859B;font-size:14px}
 .msg{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid #1a1a2a}
 .avatar{width:40px;height:40px;border-radius:50%;background:#343B83}
 .body{flex:1}
 .meta{display:flex;gap:10px;font-size:13px;color:#85859B}
 .author{color:#A7A2FF;font-weight:600}
 .content{margin-top:4px;white-space:pre-wrap;line-height:1.5}
 .files a{display:inline-block;margin-top:6px;padding:4px 10px;background:#1a1a2a;color:#A7A2FF;border-radius:6px;text-decoration:none;font-size:13px;margin-right:6px}
</style></head><body>
 <div class="header">
   <h1>Ticket #${ticket.number}</h1>
   <div class="meta-grid">
     <div>Server: ${guild.name}</div>
     <div>Creator: ${meta.creator}</div>
     <div>Status: ${ticket.status}</div>
     <div>Claimed by: ${meta.staff || 'Unclaimed'}</div>
     <div>Created: ${new Date(ticket.created_at * 1000).toUTCString()}</div>
     <div>Closed: ${ticket.closed_at ? new Date(ticket.closed_at * 1000).toUTCString() : '—'}</div>
     <div>Reason: ${ticket.close_reason || '—'}</div>
     <div>Category: ${meta.category || '—'}</div>
   </div>
 </div>
 ${rows}
</body></html>`;
}