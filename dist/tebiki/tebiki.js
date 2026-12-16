(() => {
  'use strict';
  const config = window.WOODDECK_CONFIG || {};
  // LP（assets/shop.js）と同じ決まり：https の LINE か UTAGE の LINE の入口だけを開く
  const okUrl = value => {
    try {
      const url = new URL(value);
      const ok = ['lin.ee', 'line.me'].includes(url.hostname) || (url.hostname === 'utage-system.com' && url.pathname.startsWith('/line/open/'));
      return url.protocol === 'https:' && ok && !url.username && !url.password && !url.port ? url.href : '';
    } catch { return ''; }
  };
  const lineUrl = okUrl(config.lineUrl || '');

  const dialog = document.getElementById('lineDialog');
  // コピーは、許可の確認などで止まることがあるので、1.5秒で切り上げて、下の方法に移る
  const withTimeout = (promise, ms) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);
  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await withTimeout(navigator.clipboard.writeText(value), 1500); return true; } catch { /* 下の方法で */ }
    }
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    (dialog.open ? dialog : document.body).appendChild(field);
    field.select();
    field.setSelectionRange(0, value.length);
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
  }

  const bun = document.getElementById('ldBun');
  const setsu = document.getElementById('ldSetsu');
  const open = document.getElementById('ldOpen');
  const mada = document.getElementById('ldMada');
  let current = '';
  async function soudan(text) {
    current = text;
    bun.textContent = text;
    setsu.textContent = '相談の文をコピーしています…';
    if (lineUrl) { open.href = lineUrl; open.hidden = false; mada.hidden = true; }
    else { open.hidden = true; mada.hidden = false; }
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
    const copied = await copyText(text);
    if (current !== text) return;
    setsu.textContent = copied
      ? '相談の文をコピーしました。LINE のトークに貼り付けて、お庭の写真1枚と一緒に送ってください。'
      : 'コピーできませんでした。下の文を長押しして選び、コピーしてから LINE で送ってください。';
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-soudan]');
    if (button) { event.preventDefault(); soudan(button.getAttribute('data-soudan')); }
  });
  document.getElementById('ldCopy').addEventListener('click', async () => {
    const copied = await copyText(current);
    setsu.textContent = copied ? 'もう一度コピーしました。' : 'コピーできませんでした。下の文を長押しして選んでください。';
  });
  document.getElementById('ldClose').addEventListener('click', () => {
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  });

  // 01：使い方と人数を選ぶと、早見の16通りから広さの目安を出す
  const data = document.getElementById('hayamiData');
  const form = document.getElementById('hayamiForm');
  if (data && form) {
    const H = JSON.parse(data.textContent);
    const fix = v => Number(v).toFixed(1);
    const update = () => {
      const t = (form.querySelector('input[name="t"]:checked') || {}).value;
      const n = (form.querySelector('input[name="n"]:checked') || {}).value;
      if (!t || !n) return;
      const row = H.tsukaikata.find(r => r.na === t);
      const col = H.ninzu.indexOf(n);
      const [x, y] = row.atai[col].split('×').map(Number);
      const m = Math.round(x * y * H.keisu * 10) / 10;   // 売られている刻み（尺・間）で掛けた広さ
      document.getElementById('kYoko').firstChild.nodeValue = fix(x);
      document.getElementById('kOku').firstChild.nodeValue = fix(y);
      document.getElementById('kHiro').firstChild.nodeValue = fix(m);
      document.getElementById('kErabi').textContent = t + '・' + n;
      document.querySelectorAll('.hayami td[data-t]').forEach(td => {
        td.classList.toggle('on', td.dataset.t === t && td.dataset.n === n);
      });
      document.getElementById('kBotan').setAttribute('data-soudan', '手引き／' + t + '・' + n + '・約' + fix(x) + '×' + fix(y) + 'm');
      document.getElementById('kSaki').href = '../06/#' + H.sho[t];
    };
    form.addEventListener('change', update);
    update();
  }
})();
