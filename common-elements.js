import { element, elementNS } from './evince.js';

export const a = (...slots) => element('a', ...slots);
export const article = (...slots) => element('article', ...slots);
export const aside = (...slots) => element('aside', ...slots);
export const b = (...slots) => element('b', ...slots);
export const blockquote = (...slots) => element('blockquote', ...slots);
export const br = (...slots) => element('br', ...slots);
export const button = (...slots) => element('button', ...slots);
export const canvas = (...slots) => element('canvas', ...slots);
export const caption = (...slots) => element('caption', ...slots);
export const code = (...slots) => element('code', ...slots);
export const col = (...slots) => element('col', ...slots);
export const colgroup = (...slots) => element('colgroup', ...slots);
export const div = (...slots) => element('div', ...slots);
export const footer = (...slots) => element('footer', ...slots);
export const form = (...slots) => element('form', ...slots);
export const h1 = (...slots) => element('h1', ...slots);
export const h2 = (...slots) => element('h2', ...slots);
export const h3 = (...slots) => element('h3', ...slots);
export const h4 = (...slots) => element('h4', ...slots);
export const h5 = (...slots) => element('h5', ...slots);
export const h6 = (...slots) => element('h6', ...slots);
export const header = (...slots) => element('header', ...slots);
export const i = (...slots) => element('i', ...slots);
export const img = (...slots) => element('img', ...slots);
export const input = (...slots) => element('input', ...slots);
export const label = (...slots) => element('label', ...slots);
export const main = (...slots) => element('main', ...slots);
export const nav = (...slots) => element('nav', ...slots);
export const output = (...slots) => element('output', ...slots);
export const p = (...slots) => element('p', ...slots);
export const pre = (...slots) => element('pre', ...slots);
export const section = (...slots) => element('section', ...slots);
export const span = (...slots) => element('span', ...slots);
export const table = (...slots) => element('table', ...slots);
export const textarea = (...slots) => element('textarea', ...slots);
export const tbody = (...slots) => element('tbody', ...slots);
export const td = (...slots) => element('td', ...slots);
export const tfoot = (...slots) => element('tfoot', ...slots);
export const th = (...slots) => element('th', ...slots);
export const thead = (...slots) => element('thead', ...slots);
export const title = (...slots) => element('title', ...slots);
export const tr = (...slots) => element('tr', ...slots);
export const u = (...slots) => element('u', ...slots);

export const path = (...slots) =>
  elementNS('http://www.w3.org/2000/svg', 'path', ...slots);
export const rect = (...slots) =>
  elementNS('http://www.w3.org/2000/svg', 'rect', ...slots);
export const svg = (...slots) =>
  elementNS('http://www.w3.org/2000/svg', 'svg', ...slots);
export const g = (...slots) =>
  elementNS('http://www.w3.org/2000/svg', 'g', ...slots);
