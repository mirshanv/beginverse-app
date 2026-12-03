import { ACCENTS } from '../theme';
import type { DeliveryEntry, FormState } from '../types';
import { computePayment, computeProject } from './calc';
import { escapeHtml as e, formatDate, formatMoney, formatTime, hexA, initials, nl2br } from './format';

const stamp = (d: DeliveryEntry) => {
  const base = d.date ? new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate()).getTime() : 0;
  return base + (d.time ? (d.time.getHours() * 60 + d.time.getMinutes()) * 60000 : 0);
};

export function buildReportHtml(s: FormState, opts: { preview?: boolean } = {}): string {
  const { company: c, client, project: p, branding: b } = s;
  const acc = ACCENTS[b.accent];
  const P = acc.primary;
  const S = acc.secondary;
  const PT = '#9A7A12'; // darker gold for text on white
  const proj = computeProject(p);
  const pay = computePayment(s.payment);
  const cur = b.currency;
  const money = (n: number) => e(formatMoney(n, cur));
  const today = formatDate(new Date());

  const statusHex = pay.status === 'Fully Paid' ? '#16A34A' : pay.status === 'Partially Paid' ? '#F59E0B' : '#EF4444';

  // ---------- header ----------
  const logo = c.logoBase64
    ? `<img src="data:${e(c.logoMime)};base64,${c.logoBase64}" alt="logo"/>`
    : `<span class="ini">${e(initials(c.name))}</span>`;

  const contactLine = (k: string, v: string) => (v.trim() ? `<div><b>${k}</b>${e(v.trim())}</div>` : '');
  const contactHtml = [
    contactLine('Phone', c.phone),
    contactLine('Email', c.email),
    contactLine('Web', c.website),
    contactLine('Instagram', c.instagram),
    contactLine('Address', c.address),
  ].join('');

  // ---------- deliveries ----------
  const sorted = [...s.deliveries].sort((a, z) =>
    a.status === z.status ? stamp(a) - stamp(z) : a.status === 'delivered' ? -1 : 1,
  );
  const next = sorted.find((d) => d.status === 'upcoming');
  const rows = sorted
    .map((d, i) => {
      const done = d.status === 'delivered';
      return `<tr class="avoid">
        <td class="n">${String(i + 1).padStart(2, '0')}</td>
        <td><div class="rt">${e(d.label.trim() || (done ? 'Delivered video' : 'Upcoming video'))}</div>${
          d.note.trim() ? `<div class="rn">${nl2br(d.note.trim())}</div>` : ''
        }</td>
        <td>${e(formatDate(d.date))}</td>
        <td>${e(formatTime(d.time) || '—')}</td>
        <td class="r"><span class="badge ${done ? 'b-done' : 'b-up'}"><i></i>${done ? 'Delivered' : 'Upcoming'}</span></td>
      </tr>`;
    })
    .join('');

  const nextCard = next
    ? `<div class="next avoid">
        <div class="nl">Upcoming Video Delivery</div>
        <div class="nv">${e(formatDate(next.date))}${next.time ? ` <span>at ${e(formatTime(next.time))}</span>` : ''}</div>
        ${next.label.trim() ? `<div class="nd">${e(next.label.trim())}</div>` : ''}
      </div>`
    : '';

  // ---------- payment ----------
  const addRows = s.payment.additional
    .filter((a) => parseFloat(a.amount) > 0)
    .map(
      (a, i) => `<tr class="avoid"><td>Additional Payment ${i + 1}<small>${e(formatDate(a.date))}</small></td><td class="r amt">${money(
        parseFloat(a.amount),
      )}</td></tr>`,
    )
    .join('');

  const sig = b.showSignature
    ? `<div class="sig"><div class="line"></div><div class="sl">Authorized Signature</div>${
        b.signatory.trim() ? `<div class="sn">${e(b.signatory.trim())}</div>` : ''
      }<div class="sn">Date: ____ / ____ / ________</div></div>`
    : '';

  const css = `
*{box-sizing:border-box;margin:0;padding:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@page{size:A4;margin:12mm 0}
html,body{font-family:-apple-system,'Helvetica Neue',Helvetica,Arial,sans-serif;color:#111111;font-size:11px;line-height:1.5}
.sheet{padding:0 12mm}
${opts.preview ? `body{background:#D9DAE4;padding:14px 0}.sheet{width:210mm;margin:0 auto;background:#fff;padding:12mm;box-shadow:0 8px 30px rgba(11,16,48,.25)}` : ''}
.avoid{page-break-inside:avoid;break-inside:avoid}
.hero{position:relative;overflow:hidden;border-radius:20px;background:linear-gradient(135deg,#0A0A0A 0%,#1C1C1C 60%,${P} 150%)}
.orb{position:absolute;border-radius:50%}
.o1{width:190px;height:190px;right:-50px;top:-70px;background:${hexA(P, 0.35)}}
.o2{width:120px;height:120px;right:120px;bottom:-70px;background:${hexA(S, 0.22)}}
.hin{position:relative;display:flex;justify-content:space-between;align-items:center;padding:22px 24px}
.brand{display:flex;align-items:center;flex:1;min-width:0}
.logo{height:64px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-right:16px;flex:none;padding:10px 18px}
.logo img{height:40px;width:auto;display:block}
.ini{font-size:24px;font-weight:800;color:${PT}}
.co{font-size:21px;font-weight:800;color:#fff;letter-spacing:.3px;line-height:1.2}
.tag{font-size:11px;color:${S};margin-top:4px;letter-spacing:.5px}
.contact{text-align:right;width:62mm;flex:none;font-size:9.5px;color:#D8D2BC;line-height:1.65;margin-left:14px}
.contact b{color:${S};font-size:7.5px;letter-spacing:1.4px;text-transform:uppercase;margin-right:6px}
.title{margin:26px 0 20px}
.eyebrow{font-size:9px;letter-spacing:3px;color:${PT};font-weight:700;text-transform:uppercase;margin-bottom:6px}
h1{font-size:25px;letter-spacing:1px;color:#0A0A0A;font-weight:800;line-height:1.15}
h1 span{color:${PT}}
.accent{height:4px;width:70px;border-radius:4px;background:linear-gradient(90deg,${P},${S});margin:10px 0 8px}
.meta{font-size:10px;color:#6B7080}.meta b{color:#0A0A0A}
.sh{display:flex;align-items:center;margin:24px 0 12px;page-break-after:avoid;break-after:avoid}
.num{font-size:9px;font-weight:800;color:#111;background:${P};border-radius:6px;padding:3px 7px;letter-spacing:1px;margin-right:10px}
.st{font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#0A0A0A;margin-right:12px}
.ln{flex:1;height:1px;background:#E7E8F0}
.cols{display:flex}.col{flex:1}.col+.col{margin-left:12px}
.card{border:1px solid #E7E8F0;border-radius:16px;padding:14px 16px;background:#fff}
.soft{background:#FBF7E9;border-color:${hexA(P, 0.18)}}
.k{font-size:8px;text-transform:uppercase;letter-spacing:1.4px;color:#8A8DA0;font-weight:700}
.v{font-size:13px;font-weight:700;color:#0A0A0A;margin:2px 0 10px;word-break:break-word}
.v:last-child{margin-bottom:0}
.v.sm{font-size:11px;font-weight:600}
.cc{display:flex;justify-content:space-between;align-items:flex-start}
.ct{flex:1;min-width:0}
.clogo{width:78px;height:78px;flex:none;margin-left:12px;border:1px solid #E7E8F0;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:8px}
.clogo img{max-width:100%;max-height:100%;object-fit:contain}
.desc{font-size:11px;color:#3A3D55;line-height:1.65}
.stats{display:flex;margin-top:12px}
.stat{flex:1;border-radius:16px;padding:14px 16px;color:#fff}
.stat+.stat{margin-left:10px}
.stat .nn{font-size:30px;font-weight:800;line-height:1}
.stat .ll{font-size:8.5px;text-transform:uppercase;letter-spacing:1.5px;margin-top:6px;opacity:.85}
.s1{background:linear-gradient(135deg,#0A0A0A,#262626)}
.s2{background:linear-gradient(135deg,#2B2B2B,#3A3A3A)}
.s3{background:linear-gradient(135deg,${S},${P});color:#111}
.bar{height:8px;border-radius:99px;background:#EFE8D0;overflow:hidden}
.fill{height:100%;border-radius:99px;background:linear-gradient(90deg,${P},${S})}
.prog{margin-top:12px}
.prog .row{display:flex;justify-content:space-between;font-size:9.5px;color:#6B7080;margin-bottom:6px}
.next{margin-bottom:12px;border-radius:16px;padding:14px 18px;background:linear-gradient(135deg,${hexA(P, 0.1)},${hexA(S, 0.1)});border:1px dashed ${P}}
.nl{font-size:8px;letter-spacing:1.6px;text-transform:uppercase;font-weight:800;color:${PT}}
.nv{font-size:18px;font-weight:800;color:#0A0A0A;margin-top:3px}.nv span{font-size:12px;font-weight:600;color:#6B7080}
.nd{font-size:10.5px;color:#3A3D55;margin-top:2px}
.tw{border:1px solid #E7E8F0;border-radius:16px;overflow:hidden}
table{width:100%;border-collapse:collapse}
th{background:#0A0A0A;color:#fff;font-size:8px;letter-spacing:1.4px;text-transform:uppercase;text-align:left;padding:9px 12px;font-weight:700}
td{padding:10px 12px;border-top:1px solid #EEEFF5;vertical-align:top;font-size:10.5px}
tbody tr:nth-child(even) td{background:#FAFAF7}
th.r,td.r{text-align:right}
td.n{width:34px;font-weight:800;color:${PT}}
.rt{font-weight:700;color:#0A0A0A}.rn{font-size:9.5px;color:#7A7D92;margin-top:2px}
.badge{display:inline-block;font-size:8.5px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;padding:4px 9px;border-radius:99px;white-space:nowrap}
.badge i{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:5px;vertical-align:1px}
.b-done{background:#DCFCE7;color:#15803D}.b-done i{background:#16A34A}
.b-up{background:${hexA(P, 0.18)};color:${PT}}.b-up i{background:${P}}
.notes{margin-top:12px}
.pay{border-radius:20px;padding:20px 22px;color:#fff;background:linear-gradient(135deg,#0A0A0A 0%,#1C1C1C 70%,${hexA(P, 0.9)} 160%);position:relative;overflow:hidden}
.pay .o1{top:-80px;right:-40px;width:170px;height:170px}
.ptop{position:relative;display:flex;justify-content:space-between;align-items:flex-end}
.pl{font-size:8.5px;letter-spacing:1.8px;text-transform:uppercase;color:#CFC6A6;font-weight:700}
.big{font-size:30px;font-weight:800;margin-top:4px;line-height:1.1}
.pill{display:inline-block;padding:6px 14px;border-radius:99px;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;background:${hexA(statusHex, 0.2)};color:#fff;border:1px solid ${statusHex}}
.pill i{display:inline-block;width:7px;height:7px;border-radius:50%;background:${statusHex};margin-right:6px}
.pay .bar{background:rgba(255,255,255,.15);margin-top:16px;position:relative}
.pp{font-size:9.5px;color:#CFC6A6;margin-top:6px;position:relative}
.ptbl{margin-top:12px}
td small{display:block;font-size:9px;color:#8A8DA0;margin-top:1px}
.amt{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
tr.tot td{background:${hexA(P, 0.08)}!important;font-weight:800;color:#0A0A0A}
tr.rem td{background:#0A0A0A!important;color:#fff;font-weight:800}
.foot{margin-top:28px}
.thanks{border-radius:18px;padding:18px 22px;background:#FBF7E9;border-left:5px solid ${P}}
.ty{font-size:16px;font-weight:800;color:#0A0A0A}
.ty span{color:${PT}}
.thanks p{margin-top:6px;color:#3A3D55;font-size:11px;line-height:1.65}
.fr{display:flex;margin-top:18px;align-items:flex-end}
.fc{flex:1;font-size:9.5px;color:#4A4D65;line-height:1.7}
.fc b{color:#0A0A0A}
.sig{width:64mm;flex:none;margin-left:20px}
.sig .line{height:46px;border-bottom:1.5px solid #0A0A0A}
.sl{font-size:8.5px;letter-spacing:1.4px;text-transform:uppercase;font-weight:800;color:#0A0A0A;margin-top:6px}
.sn{font-size:9.5px;color:#6B7080;margin-top:3px}
.legal{margin-top:18px;padding-top:10px;border-top:1px solid #E7E8F0;text-align:center;font-size:8.5px;color:#9A9DB0;letter-spacing:.4px}
`;

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=${opts.preview ? 794 : 'device-width'}, initial-scale=1"/>
<title>Video Project Delivery Report</title><style>${css}</style></head>
<body><div class="sheet">

<div class="hero avoid"><div class="orb o1"></div><div class="orb o2"></div>
  <div class="hin">
    <div class="brand"><div class="logo">${logo}</div>
      ${c.logoBase64 ? '' : `<div><div class="co">${e(c.name)}</div>${c.tagline.trim() ? `<div class="tag">${e(c.tagline)}</div>` : ''}</div>`}
    </div>
    <div class="contact">${contactHtml}</div>
  </div>
</div>

<div class="title avoid">
  <div class="eyebrow">Production Report</div>
  <h1>VIDEO PROJECT <span>DELIVERY REPORT</span></h1>
  <div class="accent"></div>
  <div class="meta">Report date: <b>${e(today)}</b></div>
</div>

<div class="sh"><span class="num">01</span><span class="st">Client</span><span class="ln"></span></div>
<div class="cols avoid">
  <div class="col card cc"><div class="ct"><div class="k">Client Name</div><div class="v">${e(client.name)}</div>
    <div class="k">Client Contact</div><div class="v sm">${e(client.phone)}${client.email.trim() ? `<br/>${e(client.email)}` : ''}</div></div>${
      client.logoBase64 ? `<div class="clogo"><img src="data:${e(client.logoMime)};base64,${client.logoBase64}" alt="client logo"/></div>` : ''
    }</div>
  <div class="col card soft"><div class="k">Project ID</div><div class="v">${e(p.projectId.trim() || '—')}</div>
    <div class="k">Project</div><div class="v sm">${e(p.name)}</div></div>
</div>

<div class="sh"><span class="num">02</span><span class="st">Project Overview</span><span class="ln"></span></div>
<div class="card avoid">
  <div class="cols"><div class="col"><div class="k">Project Name</div><div class="v">${e(p.name)}</div></div>
  <div class="col"><div class="k">Start Date</div><div class="v">${e(formatDate(p.startDate))}</div></div></div>
  <div class="k">Description</div><div class="desc" style="margin-top:3px">${nl2br(p.description)}</div>
</div>
<div class="stats avoid">
  <div class="stat s1"><div class="nn">${proj.total}</div><div class="ll">Total Videos</div></div>
  <div class="stat s2"><div class="nn">${proj.delivered}</div><div class="ll">Delivered</div></div>
  <div class="stat s3"><div class="nn">${proj.pending}</div><div class="ll">Pending</div></div>
</div>
<div class="prog avoid"><div class="row"><span>Delivery progress</span><span><b>${proj.percent}%</b> complete</span></div>
  <div class="bar"><div class="fill" style="width:${proj.percent}%"></div></div></div>

<div class="sh"><span class="num">03</span><span class="st">Video Delivery Schedule</span><span class="ln"></span></div>
${nextCard}
<div class="tw"><table>
  <thead><tr><th>#</th><th>Video Details</th><th>Delivery Date</th><th>Delivery Time</th><th class="r">Status</th></tr></thead>
  <tbody>${rows}</tbody>
</table></div>
${
  s.deliveryNotes.trim()
    ? `<div class="card soft notes avoid"><div class="k">Additional Notes</div><div class="desc" style="margin-top:3px">${nl2br(s.deliveryNotes.trim())}</div></div>`
    : ''
}

<div class="sh"><span class="num">04</span><span class="st">Payment Summary</span><span class="ln"></span></div>
<div class="pay avoid"><div class="orb o1"></div>
  <div class="ptop">
    <div><div class="pl">Remaining Balance</div><div class="big">${money(pay.remaining)}</div></div>
    <div><span class="pill"><i></i>${e(pay.status)}</span></div>
  </div>
  <div class="bar"><div class="fill" style="width:${pay.percent}%"></div></div>
  <div class="pp">${pay.percent}% of ${money(pay.total)} received</div>
</div>
<div class="tw ptbl avoid"><table><tbody>
  <tr><td>Total Project Amount</td><td class="r amt">${money(pay.total)}</td></tr>
  <tr><td>Advance Received${s.payment.advanceDate ? `<small>${e(formatDate(s.payment.advanceDate))}</small>` : ''}</td><td class="r amt">${money(pay.advance)}</td></tr>
  ${addRows}
  ${s.payment.additional.filter((a) => parseFloat(a.amount) > 0).length === 1 ? '' : `<tr><td>Additional Payments (total)</td><td class="r amt">${money(pay.additionalTotal)}</td></tr>`}
  <tr class="tot"><td>Total Paid</td><td class="r amt">${money(pay.paid)}</td></tr>
  <tr class="rem"><td>Remaining Balance</td><td class="r amt">${money(pay.remaining)}</td></tr>
  <tr><td>Payment Method</td><td class="r amt">${e(s.payment.method)}</td></tr>
</tbody></table></div>

<div class="foot avoid">
  <div class="thanks"><div class="ty">Thank <span>You</span></div><p>${nl2br(b.thankYou)}</p></div>
  <div class="fr">
    <div class="fc"><b>${e(c.name)}</b><br/>${[c.phone, c.email, c.website, c.instagram].filter((x) => x.trim()).map(e).join('<br/>')}${
      c.address.trim() ? `<br/>${nl2br(c.address)}` : ''
    }</div>
    ${sig}
  </div>
  <div class="legal">${e(c.name)} · Video Project Delivery Report · Generated ${e(today)}</div>
</div>

</div></body></html>`;
}
