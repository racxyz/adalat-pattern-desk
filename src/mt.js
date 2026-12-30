/* ---- आदेश का अनुवाद, पूरी तरह इसी डिवाइस पर ---- */
const MT_IN = ['hi', 'mr', 'ur', 'bn', 'ta', 'te'], MT_FB = ['gu', 'pa', 'ne', 'or', 'as'];
const MT_F = { hi: 16984135, mr: 27171342, ur: 26945298, bn: 16991697, ta: 27532841, te: 16608100 };
/* अदालत की अंग्रेज़ी को मशीन के समझने लायक सीधी अंग्रेज़ी में बदलना */
const MT_G = [
  [/\s+/g, ' '], [/([A-Z]{3,}|\b(?:19|20)\d\d)\s+(?=(?:The|This|These|By|Heard|It|On|In|Both|Present|CORAM|Coram|BEFORE|HON)\b)/g, '$1. '], [/\bCORAM\b/gi, 'Bench'], [/\b(MR|MRS|MS|DR|SMT|NO|NOS)\./g, (m, x) => (x[0] + x.slice(1).toLowerCase()) + ' '], [/\b([A-Z])\.\s?(?=[A-Z])/g, '$1 '], [/(?:\b[A-Z][A-Z'’]+\b[ ,]+){2,}\b[A-Z][A-Z'’]+\b/g, (m) => m.replace(/[A-Z]{4,}|\b(?:THE|OF|AND|FOR|AT|IN|NEW)\b/g, (w) => (/^(THE|OF|AND|FOR|AT|IN)$/.test(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase()))], [/\bJUSTICE ([A-Z][A-Z ]+)\b/g, (m, x) => 'Justice ' + x.replace(/[A-Z]{3,}/g, (w) => w[0] + w.slice(1).toLowerCase())], [/\bHon['’]?\s?ble\s+/gi, ''], [/\b(?:learned|ld\.?|Ld\.?)\s+(?=(?:senior |single |additional |trial |special |sessions |civil |chief |amicus|counsel|advocate|judge|magistrate|ASG|AAG|APP|SPP|public|government|state|standing|solicitor|court|division))/gi, ''],
  [/\bRs\.?\s*([\d,.]*\d)\s*(lakhs?|crores?)?\s*(?:\/\s?-)?/gi, (m, a, b) => a + ' ' + (b ? b + ' ' : '') + 'rupees '], [/₹\s*([\d,.]*\d)\s*(lakhs?|crores?)?\s*(?:\/\s?-)?/gi, (m, a, b) => a + ' ' + (b ? b + ' ' : '') + 'rupees '], [/\brupees\s+(only\b)?\s*/gi, 'rupees '], [/(\d)\s?\/-/g, '$1'],
  [/\bu\/s\.?\s*/gi, 'under Section '], [/\bu\/a\.?\s*/gi, 'under Article '], [/\br\/w\.?\s*/gi, 'read with '], [/\bw\.?e\.?f\.?\s+/gi, 'with effect from '], [/\bi\.\s?e\.,?/gi, 'that is,'], [/\be\.\s?g\.,?/gi, 'for example'], [/\bviz\.?,?/gi, 'namely'], [/\bSecs?\.\s*/g, 'Section '], [/\bArts?\.\s*/g, 'Article '],
  [/\b(No|Nos|Crl|Cr|Criminal Misc|Misc|Mr|Mrs|Ms|Dr|Smt|Shri|Sri|Km|Adv|Addl|Anr|Ors|Govt|Dept|Ltd|Pvt|Co|St|Sr|Jr|Prof|Insp|Const|Vol|Para|P|Pg)\./g, '$1'], [/\bv(?:s)?\.\s/g, 'versus '], [/\b([A-Z])\.\s?(?=[A-Z][a-z.])/g, '$1 '],
  [/\bex[\s-]?parte,?\s+ad[\s-]?interim\b/gi, 'one-sided interim'], [/\bad[\s-]?interim\s+ex[\s-]?parte\b/gi, 'one-sided interim'], [/\bex[\s-]?parte\b/gi, 'one-sided'], [/\bad[\s-]?interim\b/gi, 'interim'],
  [/\b(is|are|was|were|be|been|stands?|being)\s+(?:hereby\s+|accordingly\s+)?(?:quashed and set aside|set aside)\b/gi, '$1 cancelled'], [/\bhas(?:\s+\w+)? set aside\b/gi, 'has cancelled'], [/\bsetting aside\b/gi, 'cancelling'], [/\bset aside\b/gi, 'cancel'],
  [/\bimpugned\b/gi, 'challenged'], [/\b(petitions?|appeals?|applications?|suits?|revisions?)\s+(is|are|stands?)\s+(?:hereby\s+|accordingly\s+)?(partly\s+)?allowed\b/gi, '$1 $2 $3accepted'], [/\bdisposed of\b/gi, 'concluded'], [/\b(is|are|be|shall remain|remain|stands?)\s+stayed\b/gi, '$1 put on hold'], [/\bLeave granted\b/gi, 'Permission to appeal is granted'],
  [/\bprima facie\b/gi, 'at first sight'], [/\binter alia,?/gi, 'among other things'], [/\bsuo mot[ou]\b/gi, 'on its own'], [/\bper se\b/gi, 'by itself'], [/\bbona ?fides?\b/gi, 'genuine'], [/\bmala ?fides?\b/gi, 'bad faith'], [/\blocus standi\b/gi, 'right to file the case'], [/\bsine die\b/gi, 'indefinitely'], [/\bvide\b/gi, 'by'], [/\bipso facto\b/gi, 'automatically'], [/\bstatus quo\b/gi, 'present position'],
  [/\bcryptic and non[\s-]speaking\b/gi, 'very brief and without reasons'], [/\bnon[\s-]speaking order\b/gi, 'order without reasons'], [/\bnon[\s-]speaking\b/gi, 'without reasons'], [/\bno order as to costs\b/gi, 'No order about litigation expenses'], [/\breturnable\s+(?:in|within|by|on)\b/gi, (m) => 'with reply due' + m.slice(10)], [/\bissue notice\b/gi, 'Notice be issued'], [/\bone surety\b/gi, 'one guarantor'], [/\b(two|three|solvent|local|heavy) (solvent |local )?sureties\b/gi, '$1 $2guarantors'], [/\bsureties\b/gi, 'guarantors'], [/\bsurety\b/gi, 'guarantor'], [/\blike amount\b/gi, 'same amount'], [/\brespondent-State\b/gi, 'respondent State'], [/\bin\s+any\s+place\s+within\s+public\s+view\b/gi, 'at any place in public view'], [/\benlarged on bail\b/gi, 'released on bail'], [/\bcoercive (action|steps?|measures?)\b/gi, 'harsh or punitive $1'], [/\bheard (?:the )?(?:learned )?counsels? (?:appearing )?(?:for|on behalf of) /gi, 'We heard the lawyers of '], [/\bmedia trial\b/gi, 'trial by the media'], [/\bat the threshold\b/gi, 'at the very beginning'], [/\bback[\s-]?wages\b/gi, 'arrears of wages'], [/\bdeceased who died\b/gi, 'person who passed away'], [/\bdied\b/gi, 'passed away'], [/\s+/g, ' '],
];
const mtPre = (s) => MT_G.reduce((x, g) => x.replace(g[0], g[1]), s).trim();
/* हर लिपि के अंक एक करके गिनना */
const mtDig = (s) => String(s).replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯٠-٩۰-۹]/g, (c) => { const n = c.charCodeAt(0); return String(n >= 0x6f0 && n < 0x700 ? n - 0x6f0 : n >= 0x660 && n < 0x66a ? n - 0x660 : (n - 0x966) % 0x80); });
const mtNums = (s) => (mtDig(s).replace(/(\d),\s?(?=\d{2,3}(?!\d))/g, '$1').match(/\d+/g) || []).map((x) => x.replace(/^0+(?=\d)/, '')).sort().join(' ');
const MT_NEG = { hi: /नहीं|(^|\s)न(\s|$)|बिना|ना\s|मना|रोक|इनकार|इंकार|अस्वीकार|ख़ारिज|खारिज|कोई भी|गैर|अभाव|निषे|प्रतिबंध|विफल|असमर्थ|अनु|रहित/, mr: /नाही|(^|\s)न\s|नये|नको|नव्ह|विना|शिवाय|मनाई|नाका|फेटाळ|गैर|अभाव|नसल|नसे|नका|अ[^\s]+/, ur: /نہیں|(^|\s)نہ(\s|$)|بغیر|ممنوع|انکار|مسترد|غیر|روک|ناکام|نا/, bn: /না|নেই|নয়|নি|ছাড়া|ব্যতীত|অ[^\s]+|বিরত|খারিজ|ব্যর্থ/, ta: /இல்லை|இல்லாமல்|இன்றி|ாது|ாமல்|ாத|வில்லை|வேண்டாம்|கூடாது|மறு|தள்ளுபடி|தடு/, te: /(?:దు|వు|రు కాదు)(?=[\s.,]|$)|లేదు|లేవు|లేని|లేకుండా|కాదు|కాకుండా|లేక|లేరు|రాదు|వద్దు|కూడదు|నిరాక|ని[^\s]*ోధ|కొట్టి|లేమ|ని\s/ };
const MT_BIG = /लाख|करोड़|कोटी|লাখ|লক্ষ|কোটি|لاکھ|کروڑ|లక్షల?|కోట్ల?|லட்ச|கோடி/;
/* अनुवाद भरोसे लायक है या मूल पंक्ति ही दिखानी है */
function mtOk(src, out, l) {
  if (!out || !out.trim()) return false; if (mtNums(src) !== mtNums(out)) return false;
  if (MT_BIG.test(out) && !/lakh|lac\b|crore|million|billion/i.test(src)) return false;
  if (/\b(not|never|cannot|without|neither|nor)\b|n['’]t\b/i.test(src) && MT_NEG[l] && !MT_NEG[l].test(out)) return false;
  const r = out.length / src.length; if (src.length > 30 && (r < 0.35 || r > 3)) return false;
  return !/(\S+(?:\s\S+){0,3})(?:[\s.]+\1){3,}/.test(out);
}
const MT_AZ = { A: 'ए|अ|এ|ஏ|அ|ఎ|ఏ|اے', B: 'बी|ब|বি|பி|బి|بی', C: 'सी|क|সি|சி|సి|سی', D: 'डी|ड|ডি|டி|డి|ڈی' };
function mtPost(src, out, l) {
  let o = out.replace(/\s+/g, ' ').trim(); const a = src.match(/\(([a-z]{1,4}|[A-Z])\)/g) || [], re = /\(\s?([^\s\d()]{1,5})\s?\)/g, b = o.match(re) || []; if (a.length && a.length === b.length) { let k = 0; o = o.replace(re, () => a[k++]); }
  (src.match(/\b\d+-?[A-D]\b/g) || []).forEach((k) => { const n = k.match(/\d+/)[0]; o = o.replace(new RegExp('(^|[^\\d])' + n + '\\s?-?\\s?(?:' + MT_AZ[k.slice(-1)] + ')(?=[\\s(,.।۔]|$)'), '$1' + k); });
  o = o.replace(/(\d[A-Za-z]?)\s+\((?=[\da-zA-Z]{1,4}\))/g, '$1(').replace(/\)\s+\((?=[\da-zA-Z]{1,4}\))/g, ')(').replace(/(\d), (?=\d{2,3}(?!\d))/g, '$1,').replace(/\s([/])\s/g, '$1');
  if (l === 'hi') o = o.replace(/एस\.? ?सी\.? ?\/ ?एस\.? ?टी\.?/g, 'एससी/एसटी').replace(/विद्वत|सीखा हुआ/g, 'विद्वान').replace(/एकतरफा/g, 'एकतरफ़ा').replace(/आक्षेपित/g, 'चुनौती वाला');
  return o;
}
/* लंबे पाठ को वाक्यों में बाँटना, "No." या "Rs." पर नहीं */
function mtSplit(x) {
  const out = [], re = /([.?!;:।])\s+(?=["“(\[]?[A-Z0-9\u0900-\u097f])/g; let at = 0, m; const push = (s) => { s = s.trim(); while (s.length > 480) { let k = s.lastIndexOf(', ', 420); if (k < 160) k = s.lastIndexOf(' ', 420); if (k < 160) k = 420; out.push(s.slice(0, k + 1).trim()); s = s.slice(k + 1); } if (s) out.push(s); };
  while ((m = re.exec(x))) { const b = x.slice(at, m.index + 1); if (m[1] === '.' && /(?:\b(?:No|Nos|Rs|Mr|Mrs|Ms|Dr|Smt|Sec|Art|vs?|Crl|Cr|Ld|Addl|Ors|Anr|Adv|St|Hon|viz|para|Ltd|Pvt)|\b[A-Z]|(?:^|\s)\d{1,3})\.$/i.test(b)) continue; if (/[;:]/.test(m[1]) && b.length < 160) continue; push(b); at = m.index + m[0].length; }
  push(x.slice(at)); return out;
}
const mtLang = (s) => { const d = (s.match(/[\u0900-\u097f]/g) || []).length, e = (s.match(/[A-Za-z]/g) || []).length; return e > 12 && e > d ? 'en' : d > 12 ? 'hi' : ''; };
/*RUN*/
if (typeof module !== 'undefined') module.exports = { mtPre, mtPost, mtOk, mtSplit, mtLang, mtNums, MT_IN };
