import {ROUTES, filterQuotes, quoteErrors, portfolioSummary, positionValue, subtractCost, numberLabel, signed, sumDecimals} from './core.mjs';

const names = {FPT:'CTCP FPT',HPG:'Tập đoàn Hòa Phát',MWG:'Thế Giới Di Động',VCB:'Vietcombank',SSI:'Chứng khoán SSI',PVS:'Dịch vụ Kỹ thuật Dầu khí',VNM:'Vinamilk',ACV:'Tổng Công ty Cảng HK'};
const sectors = {FPT:'Công nghệ',HPG:'Nguyên vật liệu',MWG:'Bán lẻ',VCB:'Ngân hàng',SSI:'Chứng khoán',PVS:'Dầu khí',VNM:'Tiêu dùng',ACV:'Hạ tầng'};
const nav = [
  ['market','Thị trường','<path d="M3 10 10 3l7 7v7H3Z"/><path d="M8 17v-6h4v6"/>'],
  ['charts','Biểu đồ kỹ thuật','<path d="M3 17V3m0 14h14M6 13l4-5 3 2 4-6"/>'],
  ['portfolio','Danh mục đầu tư','<path d="M10 2v8h8A8 8 0 1 1 10 2Z"/><path d="M13 2v5h5a7 7 0 0 0-5-5Z"/>'],
  ['watchlist','Danh sách theo dõi','<path d="m10 2 2.5 5 5.5.8-4 4 .9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-4L7.5 7Z"/>'],
  ['screener','Bộ lọc cổ phiếu','<path d="M3 5h14M6 10h8m-6 5h4"/><circle cx="7" cy="5" r="1.5"/><circle cx="12" cy="10" r="1.5"/>'],
  ['workspace','Không gian nhóm','<circle cx="7" cy="6" r="3"/><path d="M1 17v-2a6 6 0 0 1 12 0v2m1-14a3 3 0 0 1 0 6m1 3a5 5 0 0 1 4 5"/>']
];
const state = {route:'market',symbol:'HOSE:FPT',range:'3M',chartType:'candles',watchlist:new Set(['HOSE:FPT','HOSE:HPG','HOSE:MWG','HOSE:VCB','HOSE:SSI']),teamWatchlist:new Set(),workspace:'personal',role:'owner',scenario:'normal',preset:'all',filters:{query:'',exchange:'all',rvol:''},members:[],feedback:[]};
const main = document.querySelector('#main');
let quotes, portfolio, presets, toastTimer;
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money = value => value === null ? '—' : `${numberLabel(value)} ₫`;
const tone = value => value === null ? 'muted' : Number(value)>0?'positive':Number(value)<0?'negative':'muted';
const badge = (text, cls='') => `<span class="badge ${cls}">${esc(text)}</span>`;
const spark = down => `<svg class="mini-spark ${down?'down':''}" viewBox="0 0 65 25" aria-hidden="true"><path d="${down?'M1 4 8 8 14 5 20 13 27 10 34 17 41 13 49 20 56 16 64 22':'M1 20 7 16 13 19 20 10 27 13 34 5 40 10 47 6 55 10 64 2'}"/></svg>`;

function effectiveQuotes() {
  return quotes.map(q => {
    if (q.instrumentId !== state.symbol) return q;
    if (state.scenario === 'unavailable') return {...q, price:null, changePct:null, rvol:null,technicalScore:null,freshness:'UNAVAILABLE',asOf:null};
    if (state.scenario === 'stale' && q.price !== null) return {...q,freshness:'STALE',asOf:'2026-11-19T07:45:00Z'};
    return q;
  });
}
const getQuote = id => effectiveQuotes().find(q=>q.instrumentId===id);
const selected = () => getQuote(state.symbol) || effectiveQuotes()[0];
const activeWatchlist = () => state.workspace==='team'?state.teamWatchlist:state.watchlist;
const canEditWatchlist = () => state.workspace==='personal' || state.role!=='viewer';
const sourceTime = q => q.asOf===null?'Chưa có thời điểm giá':new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(q.asOf));
const sessionLabel = q => ({OPEN:'Đang phiên',CLOSED:'Đóng phiên',UNKNOWN:'Chưa rõ phiên'}[q.session]);

function navigate(route, symbol=state.symbol) {
  const params = new URLSearchParams({symbol,range:state.range});
  const hash = `#${route}?${params}`;
  if (location.hash === hash) render(); else location.hash = hash;
}
function readRoute() {
  const [route='market', query=''] = location.hash.slice(1).split('?');
  state.route = ROUTES.includes(route) ? route : 'market';
  const params = new URLSearchParams(query);
  if (quotes.some(q=>q.instrumentId===params.get('symbol'))) state.symbol=params.get('symbol');
  if (['1M','3M','6M','1Y'].includes(params.get('range'))) state.range=params.get('range');
  closeMenu(); render();
}
function toast(message) {
  const node=document.querySelector('#toast');
  node.textContent=message;node.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.hidden=true,4500);
}
function closeMenu() {
  const wasOpen=document.querySelector('#sidebar').classList.contains('open');
  document.querySelector('.app-shell').inert=false;
  document.querySelector('#sidebar').removeAttribute('role');
  document.querySelector('#sidebar').removeAttribute('aria-modal');
  document.body.style.overflow='';
  document.querySelector('#sidebar').classList.remove('open');
  document.querySelector('#mobile-scrim').hidden=true;
  document.querySelector('#menu-toggle').setAttribute('aria-expanded','false');
  if(wasOpen)document.querySelector('#menu-toggle').focus();
}
function heading(title, description, action='') {
  return `<section class="page-heading"><div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${action || '<span class="date-pill">20 tháng 11, 2026</span>'}</div></section>`;
}
function metric(label, value, note, delta, down=false) {
  return `<article class="metric-card"><div class="metric-top"><span>${label}</span>${spark(down)}</div><div class="metric-value">${value}</div><div class="metric-foot">${delta?`<strong class="${down?'negative':'positive'}">${delta}</strong>`:''}<span>${note}</span></div></article>`;
}
function marketMetrics() {
  const data=effectiveQuotes(),eod=data.filter(q=>q.freshness==='EOD'),up=eod.filter(q=>q.changePct>0).length,down=eod.filter(q=>q.changePct<0).length,volume=sumDecimals(eod.map(q=>q.volume)),stale=data.filter(q=>q.freshness==='STALE').length,missing=data.filter(q=>q.price===null).length;
  return `<section class="metrics" aria-label="Thống kê tập dữ liệu mẫu">${metric('Mã trong tập quan sát',String(data.length).padStart(2,'0')+' <small>cổ phiếu</small>','HOSE · HNX · UPCoM','')}${metric('Mã tăng / giảm',`${up} <small>/</small> ${down}`,`${eod.length} mã có giá cuối phiên`,up?`+${up} mã`:'')}${metric('Khối lượng đã ghi nhận',numberLabel(Number(volume)/1000000,2)+' <small>triệu CP</small>',`Tổng ${eod.length} mã EOD trong tập mẫu`,'')}${metric('Chất lượng dữ liệu',`${eod.length} <small>/ ${data.length} mã</small>`,`${stale} giá cũ · ${missing} chưa có giá`,'')}</section>`;
}

function chartSVG(q) {
  if (q.price === null) return `<div class="state-panel empty-chart"><span class="state-icon" aria-hidden="true">⌁</span><h3>Chưa có giá cho ${esc(q.symbol)}</h3><p>Không dựng chart từ số 0. Hãy chọn một mã có dữ liệu trong danh sách.</p></div>`;
  const count = { '1M':22,'3M':58,'6M':75,'1Y':90 }[state.range];
  const width=Math.min(760,Math.max(300,window.innerWidth-(window.innerWidth<768?70:window.innerWidth<1200?274:648))),height=260,left=0,right=66,top=12,bottom=48,plot=width-right;
  const target=Number(q.price), seed=q.symbol.charCodeAt(0), points=[];
  for(let i=0;i<count;i++) {
    const base=target*(.87+i/count*.13 + .026*Math.sin(i*.42+seed)+.012*Math.sin(i*1.4));
    const open=base+Math.cos(i*1.1)*target*.009, close=base+Math.sin(i*1.7)*target*.007;
    points.push({open,close,high:Math.max(open,close)+target*(.006+.004*Math.abs(Math.sin(i))),low:Math.min(open,close)-target*(.006+.004*Math.abs(Math.cos(i))),volume:8+Math.abs(Math.sin(i*1.3))*23});
  }
  const adjustment=target-points.at(-1).close;
  points.forEach(p=>{for(const key of ['open','close','high','low'])p[key]+=adjustment;});
  const min=Math.min(...points.map(p=>p.low))*.995,max=Math.max(...points.map(p=>p.high))*1.005;
  const y = n=>top+(max-n)/(max-min)*(height-top-bottom), x=i=>left+(i+.5)*plot/count;
  const ticks=Array.from({length:5},(_,i)=>{const val=max-(max-min)*i/4,yy=y(val);return `<line class="grid" x1="0" x2="${plot}" y1="${yy}" y2="${yy}"/><text x="${plot+8}" y="${yy+4}">${numberLabel(val)}</text>`;}).join('');
  const candles=points.map((p,i)=>{const xx=x(i),yy=Math.min(y(p.open),y(p.close)),cls=p.close>=p.open?'up':'down';return `<g class="${cls}"><line x1="${xx}" x2="${xx}" y1="${y(p.high)}" y2="${y(p.low)}" stroke-width="1"/><rect x="${xx-plot/count*.28}" y="${yy}" width="${plot/count*.56}" height="${Math.max(1,Math.abs(y(p.open)-y(p.close)))}" stroke-width="0"/><rect x="${xx-plot/count*.28}" y="${height-27-p.volume*.65}" width="${plot/count*.56}" height="${p.volume*.65}" opacity=".36" stroke-width="0"/></g>`;}).join('');
  const path = values=>values.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const average=window=>points.map((_,i)=>{const ps=points.slice(Math.max(0,i-window+1),i+1);return ps.reduce((s,p)=>s+p.close,0)/ps.length;});
  const line=state.chartType==='line'?`<path class="ma" d="${path(points.map(p=>p.close))}" stroke-width="2"/>`:candles;
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Biểu đồ minh họa ${esc(q.symbol)}, ${state.range}</title><desc id="chart-desc">Nến và đường chỉ báo tự tạo phục vụ duyệt thiết kế. Không phải lịch sử giá, tín hiệu hoặc volume thị trường.</desc>${ticks}<line class="grid" x1="0" x2="${plot}" y1="${height-51}" y2="${height-51}"/>${line}<path class="ma" d="${path(average(10))}"/><path class="ma-alt" d="${path(average(25))}"/><line class="price-line" x1="0" x2="${plot}" y1="${y(target)}" y2="${y(target)}"/><text x="0" y="${height-4}">Đầu kỳ mẫu</text><text x="${plot/2}" y="${height-4}" text-anchor="middle">${state.range} · đồ thị tự tạo</text><text x="${plot}" y="${height-4}" text-anchor="end">20/11</text></svg>`;
}
function chartPanel(expanded=false) {
  const q=selected(), change=q.price===null||q.referencePrice===null?null:subtractCost(q.price,q.referencePrice);
  const warning=q.freshness==='STALE'?'<p class="panel-note accent">Giá cũ · Không dùng làm giá cập nhật hiện tại.</p>':'';
  return `<article class="panel chart-panel ${expanded?'chart-expanded':''}" aria-label="Biểu đồ mã được chọn"><div class="chart-heading"><div class="company-title"><span class="company-mark">${esc(q.symbol)}</span><div><h2>${esc(q.symbol)}</h2><small>${esc(names[q.symbol])} · ${esc(q.exchange)}</small></div></div><div class="chart-source">${badge('MẪU','amber')}${badge(q.freshness==='EOD'?'Cuối phiên':q.freshness==='STALE'?'Giá cũ':'Chưa có giá')}</div></div><div class="chart-price"><strong>${numberLabel(q.price)}</strong><span class="muted">VND</span><span class="${tone(q.changePct)}">${change===null?'—':signed(change,0)} (${q.changePct===null?'—':signed(q.changePct)+'%'})</span></div>${warning}<div class="chart-toolbar"><div class="segmented" aria-label="Khoảng thời gian">${['1M','3M','6M','1Y'].map(r=>`<button class="${r===state.range?'active':''}" data-range="${r}" aria-pressed="${r===state.range}">${r}</button>`).join('')}</div><div class="chart-legend"><span>MA10 mẫu</span><span>MA25 mẫu</span></div><button class="button small subtle" data-chart-type="${state.chartType==='candles'?'line':'candles'}" aria-label="Đổi sang ${state.chartType==='candles'?'đường':'nến'}">${state.chartType==='candles'?'Nến':'Đường'}</button></div><div class="chart-visual">${chartSVG(q)}</div><div class="chart-foot"><span>Đồ thị tự tạo · Không phải lịch sử giao dịch</span><span>VND · UTC+7</span></div><div class="source-caption"><span>Nguồn mẫu: ${esc(q.feed)}</span><span>${esc(sourceTime(q))} · ${esc(sessionLabel(q))}</span></div><div class="insight-strip"><span class="insight-symbol" aria-hidden="true">⌁</span><div><strong>${q.technicalScore===null?'Chưa đủ dữ liệu tín hiệu':q.technicalScore>=65?'Xu hướng tích cực — minh họa':q.technicalScore<45?'Xu hướng thận trọng — minh họa':'Xu hướng trung tính — minh họa'}</strong><p>Điểm quy tắc mẫu, không phải xác suất tăng giá.</p></div>${badge(q.technicalScore===null?'—':`${q.technicalScore}/100`,'amber')}</div></article>`;
}
function watchlistPanel() {
  const items=effectiveQuotes().filter(q=>activeWatchlist().has(q.instrumentId));
  return `<section class="panel"><div class="panel-heading"><h2>Đang theo dõi</h2><a href="#watchlist" class="panel-link">${items.length} mã</a></div>${items.length?items.map(q=>`<button class="watchlist-row ${q.instrumentId===state.symbol?'selected':''}" data-symbol="${q.instrumentId}" aria-pressed="${q.instrumentId===state.symbol}"><span><strong>${esc(q.symbol)}</strong><small>${esc(sectors[q.symbol])}</small></span><span class="price">${numberLabel(q.price)}</span><span class="pct ${tone(q.changePct)}">${q.changePct===null?'—':signed(q.changePct)+'%'}</span></button>`).join(''):'<div class="state-panel"><p>Chưa theo dõi mã nào.</p></div>'}<div class="watchlist-bottom"><span>Giá mẫu · VND</span><button data-search>Mở tìm kiếm</button></div></section>`;
}
function coveragePanel() {
  const data=effectiveQuotes(),eod=data.filter(q=>q.freshness==='EOD').length,stale=data.filter(q=>q.freshness==='STALE').length,missing=data.filter(q=>q.price===null).length;
  return `<section class="panel mini-note"><h3>Độ phủ dữ liệu ${badge('TẬP MẪU')}</h3><p>Ưu tiên nguồn miễn phí. Mỗi mã luôn có nhãn nguồn, thời điểm và độ mới.</p><div class="coverage-bar" role="img" aria-label="${eod} mã EOD, ${stale} mã giá cũ, ${missing} mã chưa có giá"><span style="width:${eod/data.length*100}%"></span><span style="width:${stale/data.length*100}%"></span><span style="width:${missing/data.length*100}%"></span></div><div class="coverage-labels"><span>${eod} cuối phiên</span><span>${stale} cũ</span><span>${missing} thiếu</span></div></section>`;
}
function table(items, {positions=false,stars=false}={}) {
  if (!items.length) return `<div class="state-panel"><span class="state-icon" aria-hidden="true">⌕</span><h3>Chưa có mã phù hợp</h3><p>Thử giảm điều kiện lọc hoặc thêm cổ phiếu vào danh sách theo dõi.</p><button class="button small" data-reset-filter>Đặt lại bộ lọc</button></div>`;
  return `<div class="table-wrap" role="region" tabindex="0" aria-label="Bảng dữ liệu, có thể cuộn ngang"><table><caption class="sr-only">${positions?'Vị thế danh mục mẫu':'Cổ phiếu trong tập dữ liệu mẫu'}</caption><thead><tr><th scope="col">Mã cổ phiếu</th>${positions?'<th scope="col">Số lượng</th><th scope="col">Giá vốn còn lại (₫)</th>':''}<th scope="col">Giá mẫu (₫)</th><th scope="col">Thay đổi</th>${positions?'<th scope="col">Giá trị (₫)</th><th scope="col">Lãi/lỗ chưa chốt</th>':'<th scope="col">Khối lượng (CP)</th><th scope="col">RVOL</th><th scope="col">Điểm kỹ thuật</th>'}<th scope="col">Dữ liệu</th>${stars?'<th scope="col">Theo dõi</th>':''}</tr></thead><tbody>${items.map(q=>{
    const p=portfolio.positions.find(p=>p.instrumentId===q.instrumentId),value=p?positionValue(p.quantity,q.price):null,pnl=p?subtractCost(value,p.remainingCost):null;
    return `<tr><td><div class="symbol-cell"><button class="symbol-button" data-symbol="${q.instrumentId}"><strong>${esc(q.symbol)}</strong><small>${esc(names[q.symbol])} · ${esc(q.exchange)}</small></button></div></td>${positions?`<td>${numberLabel(p.quantity)}</td><td>${numberLabel(p.remainingCost)}</td>`:''}<td>${numberLabel(q.price)}</td><td class="${tone(q.changePct)}">${q.changePct===null?'—':signed(q.changePct)+'%'}</td>${positions?`<td>${numberLabel(value)}</td><td class="${tone(pnl)}">${pnl===null?'—':signed(pnl,0)}</td>`:`<td>${numberLabel(q.volume)}</td><td>${q.rvol===null?'—':numberLabel(q.rvol,2)+'×'}</td><td><span class="score">${q.technicalScore===null?'—':`<span class="score-track"><i style="width:${q.technicalScore}%"></i></span>${q.technicalScore}`}</span></td>`}<td>${badge(q.freshness==='EOD'?'Cuối phiên':q.freshness==='STALE'?'Giá cũ':'Thiếu giá',q.freshness==='STALE'?'amber':'')}<small class="cell-meta">${esc(q.feed)} · ${esc(sourceTime(q))}<br>${esc(sessionLabel(q))}</small></td>${stars?`<td><button class="star-button ${activeWatchlist().has(q.instrumentId)?'saved':''}" ${canEditWatchlist()?'':'disabled'} data-star="${q.instrumentId}" aria-label="${activeWatchlist().has(q.instrumentId)?'Bỏ theo dõi':'Theo dõi'} ${esc(q.symbol)}" aria-pressed="${activeWatchlist().has(q.instrumentId)}">${activeWatchlist().has(q.instrumentId)?'★':'☆'}</button></td>`:''}</tr>`;
  }).join('')}</tbody></table></div>`;
}
function allocationPanel() {
  if(state.workspace==='team')return `<section class="panel"><div class="panel-heading"><h2>Danh mục của nhóm</h2>${badge('MẪU')}</div><div class="settings-body"><p>Nhóm chưa có danh mục chung. Phân bổ của cá nhân chỉ hiển thị trong không gian cá nhân.</p><a class="panel-link" href="#workspace">Quản lý không gian nhóm</a></div></section>`;
  const total=portfolioSummary(portfolio.positions,effectiveQuotes(),portfolio.cash,'VND');
  return `<section class="panel"><div class="panel-heading"><h2>Phân bổ danh mục</h2>${badge('MẪU')}</div><div class="allocation">${portfolio.positions.map(p=>{const q=getQuote(p.instrumentId)||{symbol:p.instrumentId,price:null},v=positionValue(p.quantity,q.price),pct=total.nav===null||v===null?null:Number(v)/Number(total.nav)*100;return `<div class="allocation-item"><div><strong>${q.symbol}</strong><span>${pct===null?'Chưa đủ giá':numberLabel(pct,1)+'%'}</span></div><div class="allocation-track"><i style="width:${pct??0}%"></i></div></div>`;}).join('')}<div class="allocation-item"><div><strong>Tiền mặt</strong><span>${total.nav===null?'—':numberLabel(Number(portfolio.cash)/Number(total.nav)*100,1)+'%'}</span></div><div class="allocation-track"><i style="width:${total.nav===null?0:Number(portfolio.cash)/Number(total.nav)*100}%"></i></div></div></div><div class="panel-note">Gồm tiền mặt · Danh mục cá nhân mẫu</div></section>`;
}
function marketView() {
  return heading('Thị trường','Một góc nhìn tổng thể. Một quyết định có cơ sở.')+marketMetrics()+`<div class="dashboard-grid">${chartPanel()}<aside class="right-column" aria-label="Theo dõi và chất lượng dữ liệu">${watchlistPanel()}${coveragePanel()}</aside></div><div class="bottom-grid"><section class="panel"><div class="panel-heading"><div><h2>Cổ phiếu đáng chú ý</h2><small>Thanh khoản trong tập quan sát · Dữ liệu minh họa</small></div><a class="panel-link" href="#screener">Mở bộ lọc</a></div>${table(effectiveQuotes().filter(q=>q.freshness==='EOD').sort((a,b)=>Number(b.volume)-Number(a.volume)).slice(0,4))}</section>${allocationPanel()}</div>`;
}
function chartsView() {
  return heading('Biểu đồ kỹ thuật','Đọc diễn biến giá, volume và cơ sở của tín hiệu.',`<button class="button" data-selected-star ${canEditWatchlist()?'':'disabled'}>${activeWatchlist().has(state.symbol)?'★ Đang theo dõi':'☆ Theo dõi mã'}</button>`)+`<div class="dashboard-grid">${chartPanel(true)}<aside class="right-column">${watchlistPanel()}<section class="panel mini-note"><h3>Chart đang dùng dữ liệu gì?</h3><p>Chart này là SVG minh họa local. TradingView Widget sẽ là một adapter riêng khi triển khai, sau khi kiểm chứng mã được hỗ trợ.</p><a class="panel-link" href="#settings">Xem trạng thái tích hợp</a></section></aside></div>`;
}
function portfolioView() {
  if(state.workspace==='team')return heading('Danh mục nhóm','Không gian thử nghiệm tổ chức, tách khỏi dữ liệu cá nhân.')+`<section class="panel state-panel"><span class="state-icon" aria-hidden="true">◫</span><h3>Chưa có danh mục chung</h3><p>Danh mục cá nhân không tự xuất hiện trong nhóm. Backend và nhập giao dịch chung sẽ được triển khai trong giai đoạn pilot.</p><button class="button" data-personal>Trở về không gian cá nhân</button></section>`;
  const qs=effectiveQuotes(),total=portfolioSummary(portfolio.positions,qs,portfolio.cash,'VND'),cost=sumDecimals(portfolio.positions.map(p=>p.remainingCost)),pnl=subtractCost(total.holdings,cost);
  return heading('Danh mục đầu tư','Theo dõi tài sản và hiệu quả từ những con số rõ ràng.',`<button class="button" data-export>Xuất CSV mẫu</button>`)+(!total.complete?`<p class="state-warning">Chưa đủ giá cho ${esc(total.missing.join(', '))}. Tổng tài sản và phân bổ chưa thể tính đầy đủ.</p>`:'')+(total.stale.length?`<p class="state-warning">Định giá tham khảo đang dùng giá cũ cho ${esc(total.stale.join(', '))}. Xem thời điểm của từng mã; không coi đây là giá cập nhật.</p>`:'')+`<section class="metrics">${metric('Tổng tài sản',total.nav===null?'Chưa đầy đủ':numberLabel(total.nav)+' <small>₫</small>','Gồm tiền mặt và giá trị vị thế','')}${metric('Giá trị cổ phiếu',numberLabel(total.holdings)+' <small>₫</small>','4 vị thế trong danh mục mẫu','')}${metric('Lãi/lỗ chưa thực hiện',pnl===null?'—':signed(pnl,0)+' <small>₫</small>',total.stale.length?'Có sử dụng giá cũ mẫu':'Theo giá cuối phiên mẫu',pnl===null?'':signed(Number(pnl)/Number(cost)*100)+'%',Number(pnl)<0)}${metric('Tiền mặt',numberLabel(portfolio.cash)+' <small>₫</small>','Số dư mẫu, chưa kết nối tài khoản','')}</section><div class="two-column"><section class="panel"><div class="panel-heading"><div><h2>Danh mục dài hạn</h2><small>Không gian cá nhân · 4 cổ phiếu</small></div>${badge('CHỈ XEM','amber')}</div>${table(qs.filter(q=>portfolio.positions.some(p=>p.instrumentId===q.instrumentId)),{positions:true})}<div class="panel-note">Giá vốn được cung cấp trong fixture. Engine giao dịch, nhập CSV và lịch sử hiệu suất sẽ được xây riêng.</div></section>${allocationPanel()}</div>`;
}
function watchlistView() {
  const items=effectiveQuotes().filter(q=>activeWatchlist().has(q.instrumentId));
  return heading('Danh sách theo dõi',state.workspace==='team'?'Danh sách theo dõi riêng của nhóm trong phiên demo.':'Những doanh nghiệp bạn muốn hiểu rõ hơn.',`<button class="button primary" ${canEditWatchlist()?'data-search':'disabled'}>＋ Thêm cổ phiếu</button>`)+`<section class="panel"><div class="panel-heading"><h2>${state.workspace==='team'?'Watchlist nhóm':'Góc nhìn cá nhân'}</h2><span class="result-count">${items.length} mã · Dữ liệu mẫu</span></div>${table(items,{stars:true})}</section><p class="inline-note">Thay đổi watchlist trong prototype chỉ được giữ trong phiên. Watchlist nhóm sẽ có lưu trữ và kiểm tra quyền ở backend.</p>`;
}
function screenerResults() {
  const preset=state.preset==='all'?{id:'all',label:'Tất cả',description:'',allowStale:false,rules:[]}:presets.find(p=>p.id===state.preset);
  const rules=[...preset.rules];
  if(state.filters.exchange!=='all')rules.push({field:'exchange',operator:'eq',value:state.filters.exchange});
  if(state.filters.rvol!=='')rules.push({field:'rvol',operator:'gte',value:Number(state.filters.rvol)});
  const query=state.filters.query.trim().toLocaleLowerCase('vi');
  return filterQuotes(effectiveQuotes(),{...preset,rules}).filter(q=>`${q.symbol} ${names[q.symbol]}`.toLocaleLowerCase('vi').includes(query));
}
function screenerView() {
  const items=screenerResults(),preset=presets.find(p=>p.id===state.preset);
  return heading('Bộ lọc cổ phiếu','Từ một tập dữ liệu rõ nguồn, tìm những mã phù hợp tiêu chí.')+`<section class="panel filter-panel"><form id="filter-form" class="filter-fields"><label class="field">Mã hoặc doanh nghiệp<input name="query" value="${esc(state.filters.query)}" placeholder="Tìm trong tập mã mẫu…"></label><label class="field">Sàn giao dịch<select name="exchange">${[['all','Tất cả sàn'],['HOSE','HOSE'],['HNX','HNX'],['UPCOM','UPCoM']].map(([v,l])=>`<option value="${v}" ${state.filters.exchange===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="field">RVOL tối thiểu<input name="rvol" type="number" min="0" step="0.1" value="${state.filters.rvol}" placeholder="Ví dụ: 1,2"></label><button class="button primary" type="submit">Áp dụng</button><button class="button" type="button" data-reset-filter>Đặt lại</button></form><div class="preset-list" aria-label="Mẫu bộ lọc"><button class="preset-chip ${state.preset==='all'?'active':''}" data-preset="all" aria-pressed="${state.preset==='all'}">Tất cả mã đủ dữ liệu</button>${presets.map(p=>`<button class="preset-chip ${state.preset===p.id?'active':''}" data-preset="${p.id}" aria-pressed="${state.preset===p.id}">${esc(p.label)}</button>`).join('')}</div><p class="filter-description">${esc(preset?.description || 'Mặc định loại giá cũ và giá thiếu. Các điều kiện kết hợp theo AND; dữ liệu thiếu không tự đạt bộ lọc.')}</p></section><section class="panel"><div class="panel-heading"><h2>Kết quả quan sát</h2><span class="result-count"><strong>${items.length}</strong> / 8 mã mẫu</span></div>${table(items,{stars:true})}<div class="panel-note">Độ phủ: 8 mã fixture, không phải toàn thị trường. Chưa có nguồn cho P/E, P/B hoặc dữ liệu khối ngoại nên chưa mở các tiêu chí này.</div></section>`;
}
function workspaceView() {
  const roles={owner:'Owner',editor:'Editor',viewer:'Viewer'};
  return heading('Không gian nhóm','Thiết kế cho cộng tác, với ranh giới dữ liệu rõ ràng.')+`<section class="panel workspace-hero"><span class="avatar">S</span><div><h2>Nhóm nghiên cứu SÓNG</h2><p>Workspace minh họa · Thành viên và dữ liệu tự tạo</p></div>${badge('PILOT TỔ CHỨC','amber')}</section><p class="state-warning">Mô phỏng giao diện quyền. Chưa có đăng nhập, kiểm tra quyền server hoặc gửi lời mời thật.</p><div class="two-column"><section class="panel"><div class="panel-heading"><h2>Thành viên</h2><label class="role-control">Xem với vai trò<select id="role-select" aria-label="Mô phỏng vai trò">${Object.entries(roles).map(([v,l])=>`<option value="${v}" ${state.role===v?'selected':''}>${l}</option>`).join('')}</select></label></div>${[['MA','Minh Anh','Điều phối nhóm','owner'],['HN','Hoàng Nam','Nghiên cứu doanh nghiệp','editor'],['TL','Thảo Linh','Quan sát danh mục','viewer'],...state.members].map(([initial,name,desc,role])=>`<div class="member-row"><span class="avatar">${esc(initial)}</span><div><strong>${esc(name)}</strong><small>${esc(desc)}</small></div>${badge(roles[role],role==='owner'?'amber':'')}</div>`).join('')}<form id="invite-form" class="invite-form"><label class="field">Thử thêm thành viên mẫu<input name="member" maxlength="40" required placeholder="Tên hiển thị (mẫu)" ${state.role!=='owner'?'disabled':''}></label><button type="submit" class="button primary" ${state.role!=='owner'?'disabled':''}>Thêm vào demo</button></form><p class="demo-form-note">Chỉ Owner có thao tác quản trị trong thiết kế. Không gửi email hoặc tạo quyền truy cập thực.</p></section><section class="panel"><div class="panel-heading"><h2>Phạm vi từng vai trò</h2></div><div class="settings-body"><ul class="check-list"><li>Owner quản lý thành viên và cấu hình nhóm.</li><li>Editor cập nhật nội dung dùng chung.</li><li>Viewer đọc nội dung được cấp.</li></ul><p>Danh mục cá nhân được giữ riêng khi chuyển sang không gian nhóm.</p><button class="button" data-team>${state.workspace==='team'?'Đang ở không gian nhóm':'Thử vào không gian nhóm'}</button></div></section></div>`;
}
function settingsView() {
  return heading('Cài đặt & dữ liệu','Biết dữ liệu đến từ đâu, trước khi dùng chúng để quyết định.')+`<div class="two-column"><div class="settings-stack"><section class="panel"><div class="panel-heading"><h2>Nguồn dữ liệu</h2>${badge('LOCAL DEMO','amber')}</div><div class="settings-body"><div class="source-item"><div><h3>Fixture của dự án</h3><p>8 mã mẫu · file local · currency VND · không cập nhật thị trường</p></div>${badge('Đang dùng','amber')}</div><div class="source-item"><div><h3>Feed chứng khoán Việt Nam</h3><p>Ưu tiên miễn phí; chờ kiểm chứng quyền, mã hỗ trợ và quota.</p></div>${badge('Chưa kết nối')}</div><div class="source-item"><div><h3>TradingView Widget</h3><p>Adapter hiển thị độc lập, cần kiểm chứng mã nhúng. Không dùng để lấy giá backend.</p></div>${badge('Chưa tích hợp')}</div></div></section><section class="panel"><div class="panel-heading"><h2>Thử trạng thái giao diện</h2></div><div class="settings-body"><label class="field data-state-control">Trạng thái cần xem<select id="scenario-select">${[['normal','Bình thường'],['loading','Đang tải'],['empty','Chưa có dữ liệu'],['error','Lỗi nguồn'],['stale','Giá cũ của mã đang chọn'],['unavailable','Thiếu giá của mã đang chọn']].map(([v,l])=>`<option value="${v}" ${v===state.scenario?'selected':''}>${l}</option>`).join('')}</select></label><p>Chọn trạng thái rồi mở Thị trường, Biểu đồ hoặc Danh mục để kiểm tra. Trạng thái chỉ mô phỏng, không phản ánh tình trạng provider.</p><a class="button" href="#market">Xem trạng thái trên Thị trường</a></div></section></div><section class="panel"><div class="panel-heading"><h2>Phạm vi bản thiết kế</h2></div><div class="settings-body"><ul class="check-list"><li>Theme tối và layout responsive.</li><li>7 màn hình có điều hướng.</li><li>Tìm mã, watchlist và bộ lọc mẫu.</li><li>Minh họa workspace và vai trò.</li><li>Nhãn nguồn, giá thiếu và giá cũ.</li></ul><p>Giao dịch, lưu trữ lâu dài, đăng nhập và dữ liệu thật được triển khai ở các lát cắt tiếp theo.</p></div></section></div>`;
}

function render() {
  const focused=document.activeElement;
  const focusKey=main.contains(focused)?(focused.id?'#'+CSS.escape(focused.id):focused.name?'[name="'+CSS.escape(focused.name)+'"]':['range','chartType','star','preset'].find(key=>focused.dataset?.[key])?[...Object.entries(focused.dataset)].map(([key,value])=>'[data-'+key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+'="'+CSS.escape(value)+'"]').join(''):null):null;
  document.querySelector('#main-nav').innerHTML=nav.map(([id,label,path])=>`<a class="nav-item ${state.route===id?'active':''}" href="#${id}" ${state.route===id?'aria-current="page"':''}><svg viewBox="0 0 20 20" aria-hidden="true">${path}</svg><span>${label}</span>${id==='workspace'?'<small>PILOT</small>':''}</a>`).join('');
  document.querySelector('#breadcrumb-page').textContent=nav.find(n=>n[0]===state.route)?.[1] || 'Cài đặt';
  document.querySelector('#workspace-name').textContent=state.workspace==='personal'?'Không gian cá nhân':'Nhóm nghiên cứu';
  document.title=`${nav.find(n=>n[0]===state.route)?.[1] || 'Cài đặt'} — SÓNG`;
  if (state.route!=='settings' && ['loading','empty','error'].includes(state.scenario)) {
    const labels={loading:['Đang tải dữ liệu — mô phỏng','Trạng thái tải được giữ để kiểm tra layout, không có request thị trường đang chạy.'],empty:['Chưa có dữ liệu','Màn hình trống vẫn cung cấp bước tiếp theo cho người dùng.'],error:['Chưa thể nhận dữ liệu','Trạng thái lỗi nguồn minh họa. Không âm thầm thay bằng số liệu khác.']};
    const [title,desc]=labels[state.scenario];
    main.innerHTML=heading(nav.find(n=>n[0]===state.route)?.[1] || 'Danh mục','Kiểm tra các trạng thái giao diện.')+`<section class="panel state-panel">${state.scenario==='loading'?'<div class="skeleton" aria-hidden="true"></div>':'<span class="state-icon" aria-hidden="true">⌁</span>'}<h3>${title}</h3><p>${desc}</p><a class="button" href="#settings">Đổi trạng thái trong Cài đặt</a></section>`;
  } else main.innerHTML=({market:marketView,charts:chartsView,portfolio:portfolioView,watchlist:watchlistView,screener:screenerView,workspace:workspaceView,settings:settingsView}[state.route])();
  if(focusKey)main.querySelector(focusKey)?.focus({preventScroll:true});
}

function searchResults(query='') {
  const needle=query.toLocaleLowerCase('vi').trim(),items=quotes.filter(q=>`${q.symbol} ${names[q.symbol]}`.toLocaleLowerCase('vi').includes(needle));
  document.querySelector('#search-results').innerHTML=items.length?items.map(q=>`<button class="search-result" data-search-symbol="${q.instrumentId}"><span><strong>${esc(q.symbol)}</strong> <small>${esc(names[q.symbol])}</small></span><small>${esc(q.exchange)}</small></button>`).join(''):'<p class="dialog-note">Không tìm thấy mã trong tập dữ liệu mẫu.</p>';
}
function openSearch() {
  const dialog=document.querySelector('#search-dialog');
  searchResults();document.querySelector('#symbol-search').value='';
  if(!dialog.open)dialog.showModal();
  document.querySelector('#symbol-search').focus();
}

document.addEventListener('click',event=>{
  const target=event.target.closest('button,a'); if(!target)return;
  if(target.dataset.symbol){navigate(['market','charts'].includes(state.route)?state.route:'charts',target.dataset.symbol);return;}
  if(target.dataset.range){state.range=target.dataset.range;navigate(state.route);return;}
  if(target.dataset.chartType){state.chartType=target.dataset.chartType;render();return;}
  if(target.hasAttribute('data-star') || target.hasAttribute('data-selected-star')){
    if(!canEditWatchlist()){toast('Vai trò Viewer chỉ xem watchlist nhóm trong demo.');return;}
    const id=target.dataset.star || state.symbol;
    activeWatchlist().has(id)?activeWatchlist().delete(id):activeWatchlist().add(id);
    render();toast('Đã cập nhật danh sách theo dõi trong phiên demo.');return;
  }
  if(target.hasAttribute('data-search') || target.id==='search-open'){openSearch();return;}
  if(target.dataset.searchSymbol){document.querySelector('#search-dialog').close();navigate('charts',target.dataset.searchSymbol);return;}
  if(target.dataset.preset){state.preset=target.dataset.preset;render();return;}
  if(target.hasAttribute('data-reset-filter')){state.preset='all';state.filters={query:'',exchange:'all',rvol:''};render();return;}
  if(target.id==='workspace-switch'){state.workspace=state.workspace==='personal'?'team':'personal';render();toast(`Đã đổi sang ${state.workspace==='team'?'nhóm mẫu. Danh mục cá nhân vẫn riêng tư.':'không gian cá nhân.'}`);return;}
  if(target.hasAttribute('data-team')){state.workspace='team';render();toast('Đang xem ngữ cảnh nhóm minh họa.');return;}
  if(target.hasAttribute('data-personal')){state.workspace='personal';render();return;}
  if(target.id==='feedback-open'){document.querySelector('#feedback-dialog').showModal();return;}
  if(target.dataset.close){document.getElementById(target.dataset.close).close();return;}
  if(target.hasAttribute('data-export')){
    const csv='\uFEFFMã,Số lượng,Giá vốn còn lại,Tiền tệ,Chế độ\n'+portfolio.positions.map(p=>`${p.instrumentId},${p.quantity},${p.remainingCost},${p.currency},DEMO`).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a');
    a.href=url;a.download='song-danh-muc-mau.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Đã xuất file CSV của danh mục mẫu.');return;
  }
});
document.addEventListener('submit',event=>{
  if(event.target.id==='filter-form'){
    event.preventDefault();const data=new FormData(event.target),value=data.get('rvol');
    if(value!==''&&(!Number.isFinite(Number(value))||Number(value)<0))return;
    state.filters={query:String(data.get('query')),exchange:String(data.get('exchange')),rvol:String(value)};render();toast(`Tìm thấy ${screenerResults().length} mã trong tập dữ liệu mẫu.`);
  }
  if(event.target.id==='invite-form'){
    event.preventDefault();if(state.role!=='owner')return;
    const input=event.target.elements.member,name=input.value.trim();if(!name)return;
    state.members.push([name.slice(0,2).toUpperCase(),name,'Thêm trong phiên demo','viewer']);render();toast('Đã thêm thành viên mẫu trong phiên. Không có lời mời nào được gửi.');
  }
  if(event.target.id==='feedback-form'){
    event.preventDefault();state.feedback.push(document.querySelector('#feedback-text').value.trim());document.querySelector('#feedback-dialog').close();event.target.reset();toast(`Đã giữ ${state.feedback.length} góp ý trong phiên demo. Chưa gửi lên máy chủ.`);
  }
});
document.addEventListener('change',event=>{
  if(event.target.id==='role-select'){state.role=event.target.value;render();}
  if(event.target.id==='scenario-select'){state.scenario=event.target.value;render();}
});
document.querySelector('#symbol-search').addEventListener('input',e=>searchResults(e.target.value));
document.querySelector('#menu-toggle').addEventListener('click',()=>{
  const isOpen=document.querySelector('#sidebar').classList.toggle('open');
  document.querySelector('#mobile-scrim').hidden=!isOpen;
  document.querySelector('#menu-toggle').setAttribute('aria-expanded',String(isOpen));
  document.querySelector('.app-shell').inert=isOpen;
  document.body.style.overflow=isOpen?'hidden':'';
  if(isOpen){document.querySelector('#sidebar').setAttribute('role','dialog');document.querySelector('#sidebar').setAttribute('aria-modal','true');document.querySelector('#sidebar .nav-item').focus();}
  else closeMenu();
});
document.querySelector('#mobile-scrim').addEventListener('click',closeMenu);
document.addEventListener('keydown',event=>{
  const editing=event.target.matches('input,textarea,select,[contenteditable]');
  if(event.key==='/'&&!editing&&!document.querySelector('dialog[open]')){event.preventDefault();openSearch();}
  if(event.key==='Escape')closeMenu();
  if(event.key==='Tab'&&document.querySelector('#sidebar').classList.contains('open')){
    const items=[...document.querySelectorAll('#sidebar a[href],#sidebar button:not([disabled])')],first=items[0],last=items.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
});
document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();main.focus();});
let resizeTimer;
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(quotes&&['market','charts'].includes(state.route)&&!document.querySelector('dialog[open]'))render();},180);});
window.addEventListener('hashchange',readRoute);

try {
  const paths=['/prototype/fixtures/quotes.json','/prototype/fixtures/portfolio.json','/contracts/screener-presets.json'];
  [quotes,portfolio,presets]=await Promise.all(paths.map(async path=>{const response=await fetch(path);if(!response.ok)throw new Error(`Không tải được ${path}`);return response.json();}));
  const invalid=quotes.flatMap(q=>quoteErrors(q));if(invalid.length)throw new Error(invalid.join('; '));
  readRoute();
} catch(error) {
  const panel=document.createElement('section');panel.className='panel state-panel';
  const title=document.createElement('h1');title.textContent='Chưa tải được dữ liệu mẫu';
  const text=document.createElement('p');text.textContent='Chạy npm run dev từ thư mục dự án, sau đó mở địa chỉ máy chủ local. '+error.message;
  panel.append(title,text);main.replaceChildren(panel);
}
