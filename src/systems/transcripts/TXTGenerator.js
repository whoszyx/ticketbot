export function buildTXT({ guild, ticket, messages, meta }) {
  const head = [
    `=== TICKET #${ticket.number} — ${guild.name} ===`,
    `Creator: ${meta.creator}`,
    `Status: ${ticket.status}`,
    `Claimed by: ${meta.staff || 'Unclaimed'}`,
    `Created: ${new Date(ticket.created_at * 1000).toUTCString()}`,
    ticket.closed_at ? `Closed: ${new Date(ticket.closed_at * 1000).toUTCString()}` : '',
    `Reason: ${ticket.close_reason || '—'}`,
    ''
  ]
    .filter(Boolean)
    .join('\n');

  const body = messages
    .map((m) => {
      const time = new Date(m.created_at * 1000).toISOString().replace('T', ' ').slice(0, 19);
      const files = m.attachments && JSON.parse(m.attachments).length
        ? ` [${JSON.parse(m.attachments).map((a) => a.name).join(', ')}]`
        : '';
      return `[${time}] ${m.author_tag}: ${m.content || ''}${files}`;
    })
    .join('\n');

  return `${head}\n${body}\n`;
}