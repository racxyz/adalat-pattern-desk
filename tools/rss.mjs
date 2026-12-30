// live/feed.json और live/orders.json से RSS बनाता है, ताकि कोई भी रीडर या बॉट इसे पढ़ सके।
import fs from 'node:fs';
const D = process.argv[2] || 'live', rd = (f) => { try { return JSON.parse(fs.readFileSync(`${D}/${f}.json`, 'utf8')).items; } catch { return []; } };
const x = (s) => String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const K = { defam: 'मानहानि', press: 'पत्रकार', caste: 'जाति', quota: 'आरक्षण' };
const it = [...rd('feed').map((i) => ({ t: i.t, u: i.u, d: i.d, s: i.s, k: i.k, g: i.u })), ...rd('orders').filter((i) => i.h === 'SC' && ((i.k || []).length || i.c.length)).map((i) => ({ t: 'सुप्रीम कोर्ट: ' + i.t, u: i.u, d: i.f, s: 'फ़ैसला ' + i.d, k: i.k || [], g: i.u }))].sort((a, b) => (a.d < b.d ? 1 : -1)).slice(0, 60);
const site = 'https://racxyz.github.io/adalat-pattern-desk/';
fs.writeFileSync(D + '/rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>अदालत पैटर्न डेस्क</title><link>${site}</link><description>मानहानि, प्रेस, जाति और आरक्षण के अदालती मामले। शीर्षक अपने आप जुटाए गए हैं, जाँचे हुए नहीं।</description><language>hi</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${it.map((i) => `<item><title>${x(i.t)}</title><link>${x(i.u)}</link><guid isPermaLink="false">${x(i.g)}</guid><pubDate>${new Date(i.d).toUTCString()}</pubDate><description>${x(i.s)}</description>${i.k.map((k) => `<category>${K[k] || k}</category>`).join('')}</item>`).join('\n')}\n</channel></rss>\n`);
console.log('RSS', it.length);
