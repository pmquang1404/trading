import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {quoteErrors, filterQuotes, presetErrors, positionValue, subtractCost, portfolioSummary} from '../prototype/core.mjs';
const quotes = JSON.parse(await readFile(new URL('../prototype/fixtures/quotes.json', import.meta.url)));
const portfolio = JSON.parse(await readFile(new URL('../prototype/fixtures/portfolio.json', import.meta.url)));
const presets = JSON.parse(await readFile(new URL('../contracts/screener-presets.json', import.meta.url)));

test('demo quotes cannot masquerade as LIVE; market close alone is not stale', () => {
  assert.deepEqual(quoteErrors(quotes[0]), []);
  assert.ok(quoteErrors({...quotes[0], freshness:'LIVE'}).length);
  assert.deepEqual(quoteErrors({...quotes[0], mode:'live', freshness:'LIVE', session:'CLOSED'}), []);
  assert.ok(quoteErrors({...quotes[0], price:128500}).length);
  assert.ok(quoteErrors({...quotes[0], price:'0'}).length);
  assert.ok(quoteErrors({...quotes[0], asOf:'2026-02-30T07:45:00Z'}).length);
});

test('missing values never pass numeric filters; stale excluded unless explicit', () => {
  assert.deepEqual(filterQuotes(quotes, presets[0]).map(q=>q.symbol), ['FPT','HPG','MWG']);
  assert.deepEqual(filterQuotes(quotes, presets[1]).map(q=>q.symbol), ['FPT','MWG']);
  assert.deepEqual(filterQuotes(quotes, presets[2]).map(q=>q.symbol), ['VNM','ACV']);
  const q = {...quotes[0], rvol:null};
  assert.equal(filterQuotes([q], presets[0]).length, 0);
  assert.equal(filterQuotes([{...quotes[0], rvol:1.2, volume:'1000000'}], presets[0]).length, 1);
  assert.ok(presetErrors({...presets[0], rules:[{field:'pe',operator:'gte',value:5}]}).length);
  assert.throws(()=>filterQuotes(quotes,{...presets[0],rules:[{field:'rvol',operator:'lt',value:1}]}));
  const fractional={id:'fractional',label:'Fractional',description:'Base volume',allowStale:false,rules:[{field:'volume',operator:'gte',value:0.1}]};
  assert.deepEqual(presetErrors(fractional),[]);
  assert.equal(filterQuotes([{...quotes[0],volume:'0.11',volumeUnit:'base'}],fractional).length,1);
  assert.equal(filterQuotes([{...quotes[0],volume:'0.09',volumeUnit:'base'}],fractional).length,0);
  assert.ok(presetErrors({...fractional,rules:[{field:'volume',operator:'gte',value:-1}]}).length);
  assert.ok(presetErrors({...fractional,rules:[{field:'volume',operator:'gte',value:1e30}]}).length);
});

test('position valuation is decimal exact, including amounts beyond float integer precision', () => {
  assert.equal(positionValue('0.1','0.2'), '0.02');
  assert.equal(positionValue('9007199254740993','1.01'), '9097271247288402.93');
  assert.equal(subtractCost('100.05','99.99'),'0.06');
  assert.equal(subtractCost('99.99','100.05'),'-0.06');
  assert.equal(positionValue('20', null),null);
});

test('NAV remains incomplete for missing prices or currency mismatch', () => {
  const result = portfolioSummary(portfolio.positions, quotes, portfolio.cash, 'VND');
  assert.equal(result.nav, '401750000');
  assert.equal(result.complete, true);
  const missing = quotes.map(q=>q.symbol==='FPT'?{...q,price:null,changePct:null,freshness:'UNAVAILABLE'}:q);
  const incomplete = portfolioSummary(portfolio.positions, missing, portfolio.cash,'VND');
  assert.equal(incomplete.nav,null);
  assert.deepEqual(incomplete.missing,['HOSE:FPT']);
  const differentCurrency = quotes.map(q=>q.symbol==='FPT'?{...q,currency:'USD'}:q);
  assert.equal(portfolioSummary(portfolio.positions,differentCurrency,portfolio.cash,'VND').nav,null);
  const absent=portfolioSummary(portfolio.positions,quotes.filter(q=>q.symbol!=='FPT'),portfolio.cash,'VND');
  assert.equal(absent.nav,null);
  assert.deepEqual(absent.missing,['HOSE:FPT']);
  const stale=portfolioSummary(portfolio.positions,quotes.map(q=>q.symbol==='FPT'?{...q,freshness:'STALE'}:q),portfolio.cash,'VND');
  assert.equal(stale.complete,true);
  assert.deepEqual(stale.stale,['HOSE:FPT']);
});
