const entities: Record<string, string> = {
  '&': '&amp;',
  '"': '&quot;',
  "'": '&apos;',
  '<': '&lt;',
  '>': '&gt;',
};

export function escapeXml(value: string) {
  return value.replace(/[&"'<>]/g, (character) => entities[character]);
}

export function xmlResponse(body: string, type = 'application/xml') {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, {
    headers: { 'Content-Type': `${type}; charset=utf-8` },
  });
}
