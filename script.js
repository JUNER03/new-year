(() => {
  'use strict';

  /* ============================================================
   * 基础工具 & 个性化参数
   *   方式 1：在链接后加 ?to=对方名字&from=你的名字
   *           例如：index.html?to=小美&from=阿杰
   *   方式 2：直接修改下方 DEFAULT_TO 和 DEFAULT_FROM 的引号内容
   *           （留空 '' 则根据所选身份自动称呼）
   * ============================================================ */
  const DEFAULT_TO = '';
  const DEFAULT_FROM = '';

  const $ = (s) => document.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const params = new URLSearchParams(location.search);
  const TO = (params.get('to') || DEFAULT_TO).trim().slice(0, 12);
  const FROM = (params.get('from') || DEFAULT_FROM).trim().slice(0, 12);

  const now = new Date();
  // 1 月上半月打开时视为“新年已到”，其余时间都是在等下一年
  const NEW_YEAR = now.getMonth() === 0 && now.getDate() <= 15 ? now.getFullYear() : now.getFullYear() + 1;
  const OLD_YEAR = NEW_YEAR - 1;

  const HEART_PATH = 'M50 88 C20 65 0 48 0 26 C0 10 12 0 26 0 C38 0 46 7 50 16 C54 7 62 0 74 0 C88 0 100 10 100 26 C100 48 80 65 50 88 Z';

  const ROLES = [
    {
      name: '朋友', c: ['#ff9bd0', '#ff6bb3'], call: '我的好朋友', text: '友谊万岁', palette: 'rainbow',
      msg: '谢谢你这一年里的每一次陪伴，和每一句“我在”。新的一年，愿你所求皆如愿，所行皆坦途。我们继续一起疯、一起闹、一起变得更好！'
    },
    {
      name: '闺蜜', c: ['#ff7aa8', '#ff3f80'], call: '我的宝', text: '爱你宝', palette: 'pink',
      msg: '这一年的秘密、眼泪和大笑，都有你一起分享。新的一年，奶茶我请，八卦你说，变美和暴富我们一起承包！'
    },
    {
      name: '兄弟', c: ['#ffa8d4', '#ff7ebd'], call: '兄弟', text: '一起发财', palette: 'gold',
      msg: '啥也不说了，都在心里。这一年谢谢你够义气，新的一年一起搞钱、一起开黑、一起变帅，有事随时喊我！'
    },
    {
      name: '加入 crush', c: ['#ff70c0', '#e8449c'], call: '你', text: '喜欢你', palette: 'pink',
      msg: '其实……想和你一起跨年这件事，我偷偷想了很久。谢谢你愿意点开它。新的一年，可以让我离你再近一点吗？'
    },
    {
      name: '女朋友', c: ['#ff6593', '#f0306f'], call: '我的女孩', text: '我爱你', palette: 'pink',
      msg: '这一年最幸运的事，就是身边有你。往后的每一个跨年、每一场烟花，我都想牵着你的手一起看。新年快乐，我的宝贝。'
    },
    {
      name: '男朋友', c: ['#ff94c2', '#ff6aa3'], call: '我的男孩', text: '我爱你', palette: 'pink',
      msg: '谢谢你这一年的包容和偏爱。新的一年也请多多指教呀——往后的每一场烟花，我都只想和你一起看。'
    }
  ];

  /* ============================================================
   * 页面切换
   * ============================================================ */
  let current = '';
  function go(id) {
    current = id;
    document.body.dataset.page = id;
    document.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === id));
  }

  function heartBurst(x, y, n = 16) {
    const colors = ['#ff3d87', '#ff6fa8', '#ffffff', '#ff9ccc', '#ff2f6d'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'burst-heart';
      s.textContent = '❤';
      const a = Math.random() * Math.PI * 2;
      const d = rand(60, 170);
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 'px');
      s.style.setProperty('--r', rand(-60, 60) + 'deg');
      s.style.setProperty('--s', rand(12, 26) + 'px');
      s.style.setProperty('--c', pick(colors));
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1200);
    }
  }

  /* ============================================================
   * 粉色背景：漂浮的光点和小爱心
   * ============================================================ */
  const bg = $('#bg');
  const bctx = bg.getContext('2d');
  let BW = 0, BH = 0;
  function resizeBg() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    BW = innerWidth; BH = innerHeight;
    bg.width = BW * dpr; bg.height = BH * dpr;
    bg.style.width = BW + 'px'; bg.style.height = BH + 'px';
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBg();

  function newDot(init) {
    return {
      x: Math.random() * BW,
      y: init ? Math.random() * BH : BH + 12,
      r: rand(0.6, 2.4),
      vx: rand(-0.25, 0.25),
      vy: -rand(0.15, 0.6),
      tw: Math.random() * Math.PI * 2,
      heart: Math.random() < 0.13
    };
  }
  const dots = Array.from({ length: Math.round(Math.min(110, BW * BH / 12000)) }, () => newDot(true));

  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.3);
    ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
  }

  function bgLoop() {
    requestAnimationFrame(bgLoop);
    if (current === 'p-final') return;
    bctx.clearRect(0, 0, BW, BH);
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      d.x += d.vx; d.y += d.vy; d.tw += 0.04;
      if (d.y < -12 || d.x < -12 || d.x > BW + 12) { dots[i] = newDot(false); continue; }
      const a = 0.45 + 0.45 * Math.sin(d.tw);
      if (d.heart) {
        bctx.strokeStyle = `rgba(255,255,255,${a * 0.8})`;
        bctx.lineWidth = 1;
        heartPath(bctx, d.x, d.y, d.r * 4 + 4);
        bctx.stroke();
      } else {
        bctx.fillStyle = `rgba(255,255,255,${a})`;
        bctx.beginPath();
        bctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        bctx.fill();
      }
    }
  }
  bgLoop();

  /* ============================================================
   * 第 0 页：开场打字机
   * ============================================================ */
  const introLines = [
    TO ? `嘿，${TO}～` : '嘿～',
    `${OLD_YEAR} 就快要和我们说再见了`,
    '这一年，谢谢你出现在我的日子里',
    '马上就要到新的一年了',
    '所以...'
  ];
  let introTyping = true;
  let introSkip = false;

  async function typeIntro() {
    const box = $('#typer');
    for (let i = 0; i < introLines.length; i++) {
      const p = document.createElement('p');
      if (i === introLines.length - 1) p.className = 'big';
      box.appendChild(p);
      requestAnimationFrame(() => p.classList.add('show'));
      for (const ch of introLines[i]) {
        p.textContent += ch;
        if (!introSkip) await sleep(ch === '.' ? 260 : 115);
      }
      if (!introSkip) await sleep(i === introLines.length - 2 ? 900 : 550);
    }
    introTyping = false;
    box.classList.add('done');
    $('#btnNext').classList.add('show');
    $('#tapTip').classList.add('hide');
  }

  $('#p-intro').addEventListener('click', () => { if (introTyping) introSkip = true; });
  $('#btnNext').addEventListener('click', (e) => {
    e.stopPropagation();
    go('p-ask');
  });

  /* ---------- 隐藏入口：连点开场页日历 3 次定制专属链接 ---------- */
  const makerMask = $('#makerMask');
  const mkTo = $('#mkTo');
  const mkFrom = $('#mkFrom');
  const mkRes = $('#mkRes');
  const mkLink = $('#mkLink');
  const mkTip = $('#mkTip');
  let calClicks = 0;
  let calTimer = null;

  function buildShareUrl(to, from) {
    const base = location.href.split('?')[0].split('#')[0];
    const q = [];
    if (to) q.push('to=' + encodeURIComponent(to));
    if (from) q.push('from=' + encodeURIComponent(from));
    return q.length ? base + '?' + q.join('&') : base;
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall back below */ }
    try {
      mkLink.focus();
      mkLink.select();
      mkLink.setSelectionRange(0, text.length);
      return document.execCommand('copy');
    } catch (e) {
      return false;
    }
  }

  function openMaker() {
    mkTo.value = TO;
    mkFrom.value = FROM;
    mkRes.classList.remove('show');
    mkTip.textContent = '';
    makerMask.classList.add('show');
    makerMask.setAttribute('aria-hidden', 'false');
    setTimeout(() => mkTo.focus(), 100);
  }

  function closeMaker() {
    makerMask.classList.remove('show');
    makerMask.setAttribute('aria-hidden', 'true');
    mkTo.blur();
    mkFrom.blur();
  }

  $('#calendar').addEventListener('click', (e) => {
    e.stopPropagation();
    calClicks++;
    clearTimeout(calTimer);
    if (calClicks >= 3) {
      calClicks = 0;
      openMaker();
    } else {
      calTimer = setTimeout(() => { calClicks = 0; }, 1500);
    }
  });

  $('#makerBox').addEventListener('click', (e) => e.stopPropagation());
  makerMask.addEventListener('click', closeMaker);
  $('#mkClose').addEventListener('click', closeMaker);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && makerMask.classList.contains('show')) closeMaker();
  });
  mkTo.addEventListener('keydown', (e) => { if (e.key === 'Enter') mkFrom.focus(); });
  mkFrom.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#mkGen').click(); });

  $('#mkGen').addEventListener('click', async () => {
    const to = mkTo.value.trim().slice(0, 12);
    const from = mkFrom.value.trim().slice(0, 12);
    const url = buildShareUrl(to, from);
    mkLink.value = url;
    mkRes.classList.add('show');
    const copied = await copyText(url);
    const isLocal = location.protocol === 'file:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    mkTip.textContent = (copied ? '已生成并复制到剪贴板，直接发给 Ta 吧 💗' : '已生成！点击下方「复制链接」即可 💗')
      + (isLocal ? '（提示：当前为本地地址，在 GitHub Pages 正式网址里点 3 下日历即可生成公网链接）' : '');
  });

  mkLink.addEventListener('click', () => {
    mkLink.select();
    mkLink.setSelectionRange(0, mkLink.value.length);
  });

  $('#mkCopy').addEventListener('click', async () => {
    const ok = await copyText(mkLink.value);
    mkTip.textContent = ok ? '复制成功！直接粘贴发到微信 / QQ 就不会断开了 💗' : '请长按上方链接框手动复制哦';
  });

  $('#mkOpen').addEventListener('click', () => {
    if (mkLink.value) location.href = mkLink.value;
  });

  /* ============================================================
   * 第 1 页：邀请（“再想想”会逃跑）
   * ============================================================ */
  const btnYes = $('#btnYes');
  const btnNo = $('#btnNo');
  const noHint = $('#noHint');
  const noTexts = [
    '再想想', '不可以哦', '你点不到我～', '就选同意嘛', '别挣扎啦', '我会跑的 🏃',
    '求求你了 🥺', '同意在那边 👉', '真的不考虑一下？', '哼，抓不到 😝', '换个按钮试试？'
  ];
  let noCount = 0;
  let noFree = false;
  let lastMove = 0;
  let lastTouch = 0;

  function moveNo(px, py) {
    const t = performance.now();
    if (t - lastMove < 110) return;
    lastMove = t;
    noCount++;
    btnNo.textContent = noTexts[noCount % noTexts.length];

    if (!noFree) {
      const r = btnNo.getBoundingClientRect();
      btnNo.classList.add('free');
      btnNo.style.left = r.left + 'px';
      btnNo.style.top = r.top + 'px';
      noFree = true;
      void btnNo.offsetWidth;
    }

    const bw = btnNo.offsetWidth, bh = btnNo.offsetHeight;
    const W = innerWidth, H = innerHeight;
    const mSide = 16, mTop = 54, mBot = 44;
    const yr = btnYes.getBoundingClientRect();
    const hr = $('.big-heart').getBoundingClientRect();
    const tr = $('#p-ask .title').getBoundingClientRect();
    const box = {
      left: Math.min(hr.left, yr.left, tr.left) - 18,
      right: Math.max(hr.right, yr.right, tr.right) + 18,
      top: hr.top - 16,
      bottom: yr.bottom + 20
    };
    const hit = (x, y, b) => x < b.right && x + bw > b.left && y < b.bottom && y + bh > b.top;
    let best = null, bestD = -1;
    for (let i = 0; i < 60; i++) {
      const x = rand(mSide, Math.max(mSide, W - bw - mSide));
      const y = rand(mTop, Math.max(mTop, H - bh - mBot));
      if (i < 40 ? hit(x, y, box) : hit(x, y, { left: yr.left - 24, right: yr.right + 24, top: yr.top - 24, bottom: yr.bottom + 24 })) continue;
      const d = Math.hypot(x + bw / 2 - px, y + bh / 2 - py);
      if (d > Math.min(W, H) * 0.35) { best = { x, y }; break; }
      if (d > bestD) { bestD = d; best = { x, y }; }
    }
    if (best) {
      btnNo.style.left = best.x + 'px';
      btnNo.style.top = best.y + 'px';
    }

    if (noCount === 4) { noHint.textContent = '放弃吧，这个按钮是点不到的 😏'; noHint.classList.add('show'); }
    if (noCount === 10) noHint.textContent = '乖，点「同意」就好啦 💗';
    if (noCount === 18) noHint.textContent = '你已经追了它 18 次了，同意一下嘛 🥺';
  }

  // 鼠标靠近就跑（忽略触摸后浏览器派发的兼容 mousemove）
  document.addEventListener('mousemove', (e) => {
    if (current !== 'p-ask' || performance.now() - lastTouch < 500) return;
    const r = btnNo.getBoundingClientRect();
    const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
    const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
    if (Math.hypot(dx, dy) < 60) moveNo(e.clientX, e.clientY);
  });
  // 手机上手指一碰就跑
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    lastTouch = performance.now();
    const t = e.touches[0];
    lastMove = 0;
    moveNo(t.clientX, t.clientY);
  }, { passive: false });
  // 万一真的点到了（比如键盘），也只会继续跑
  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    const r = btnNo.getBoundingClientRect();
    lastMove = 0;
    moveNo(r.left + r.width / 2, r.top + r.height / 2);
  });

  window.addEventListener('resize', () => {
    if (!noFree) return;
    const x = Math.min(parseFloat(btnNo.style.left), innerWidth - btnNo.offsetWidth - 16);
    const y = Math.min(parseFloat(btnNo.style.top), innerHeight - btnNo.offsetHeight - 44);
    btnNo.style.left = Math.max(16, x) + 'px';
    btnNo.style.top = Math.max(54, y) + 'px';
  });

  btnYes.addEventListener('click', () => {
    const r = btnYes.getBoundingClientRect();
    heartBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
    btnYes.disabled = true;
    btnYes.textContent = '就知道你会同意 💗';
    btnNo.style.transition = 'opacity .3s';
    btnNo.style.opacity = '0';
    btnNo.style.pointerEvents = 'none';
    setTimeout(() => go('p-role'), 1000);
  });

  /* ============================================================
   * 第 2 页：选择身份
   * ============================================================ */
  const rolesEl = $('#roles');
  let rolePicked = false;
  ROLES.forEach((r, i) => {
    const b = document.createElement('button');
    b.className = 'role';
    b.style.setProperty('--d', (i * 0.45) + 's');
    b.innerHTML =
      `<svg viewBox="0 0 100 90" aria-hidden="true">
         <defs><linearGradient id="rg${i}" x1="0" y1="0" x2="0" y2="1">
           <stop offset="0" stop-color="${r.c[0]}"/><stop offset="1" stop-color="${r.c[1]}"/>
         </linearGradient></defs>
         <path d="${HEART_PATH}" fill="url(#rg${i})" stroke="rgba(200,40,110,.35)" stroke-width="1"/>
         <ellipse cx="27" cy="22" rx="10" ry="6" fill="#fff" opacity=".35" transform="rotate(-30 27 22)"/>
       </svg><span>${r.name}</span>`;
    b.addEventListener('click', () => {
      if (rolePicked) return;
      rolePicked = true;
      b.classList.add('picked');
      rolesEl.querySelectorAll('.role').forEach((o) => { if (o !== b) o.classList.add('fade'); });
      const rc = b.getBoundingClientRect();
      heartBurst(rc.left + rc.width / 2, rc.top + rc.height / 2, 26);
      setTimeout(() => startFinale(r), 1150);
    });
    rolesEl.appendChild(b);
  });

  /* ============================================================
   * 声音：烟花爆炸声 + 八音盒《新年好》（Web Audio 合成，无需音频文件）
   * ============================================================ */
  let actx = null;
  let soundOn = true;
  let noiseBuf = null;
  let sfxGain = null;

  function initAudio() {
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        actx = new AC();
        sfxGain = actx.createGain();
        sfxGain.gain.value = 0.9;
        sfxGain.connect(actx.destination);
        const len = actx.sampleRate * 2;
        noiseBuf = actx.createBuffer(1, len, actx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { /* ignore */ }
  }
  ['pointerdown', 'click', 'touchend', 'keydown'].forEach((ev) =>
    document.addEventListener(ev, initAudio, { capture: true, passive: true }));

  function boom(vol = 1) {
    if (!actx || !soundOn || document.hidden) return;
    const t = actx.currentTime + rand(0.05, 0.25);
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = rand(0.6, 1);
    const f = actx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(rand(900, 1500), t);
    f.frequency.exponentialRampToValueAtTime(180, t + 1.2);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + 1.7);
  }

  function whoosh() {
    if (!actx || !soundOn || document.hidden || Math.random() < 0.4) return;
    const t = actx.currentTime;
    const src = actx.createBufferSource();
    src.buffer = noiseBuf;
    const f = actx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 8;
    f.frequency.setValueAtTime(500, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 0.9);
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t, Math.random()); src.stop(t + 1.05);
  }

  // 《新年好》简谱：1=C，3/4 拍
  const FREQ = { 1: 523.25, 2: 587.33, 3: 659.25, 4: 698.46, 5: 783.99, '-5': 392.0, '-7': 493.88 };
  const SONG = [
    [1, .5], [1, .5], [1, 1], ['-5', 1],
    [3, .5], [3, .5], [3, 1], [1, 1],
    [1, .5], [3, .5], [5, 1], [5, 1],
    [4, .5], [3, .5], [2, 2],
    [2, .5], [3, .5], [4, 1], [4, 1],
    [3, .5], [2, .5], [3, 1], [1, 1],
    [1, .5], [3, .5], [2, 1], ['-5', 1],
    ['-7', .5], [2, .5], [1, 2]
  ];
  let musicOn = false;
  let musicTimer = null;
  let musicGain = null;

  function musicNote(freq, t, dur) {
    const g = actx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + Math.max(dur * 2, 0.9));
    g.connect(musicGain);
    const o1 = actx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = freq;
    const o2 = actx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2;
    const g2 = actx.createGain();
    g2.gain.value = 0.25;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    const end = t + Math.max(dur * 2, 0.9) + 0.05;
    o1.start(t); o2.start(t); o1.stop(end); o2.stop(end);
  }

  function startMusic() {
    if (!actx || !soundOn || musicOn) return;
    musicOn = true;
    musicGain = actx.createGain();
    musicGain.gain.value = 0.55;
    musicGain.connect(actx.destination);
    const beat = 0.46;
    const loopSong = () => {
      if (!musicOn) return;
      let t = actx.currentTime + 0.1;
      for (const [n, d] of SONG) { musicNote(FREQ[n], t, d * beat); t += d * beat; }
      musicTimer = setTimeout(loopSong, (t - actx.currentTime + beat * 4) * 1000);
    };
    loopSong();
  }
  function stopMusic() {
    musicOn = false;
    clearTimeout(musicTimer);
    if (musicGain && actx) {
      musicGain.gain.setTargetAtTime(0, actx.currentTime, 0.05);
      musicGain = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!actx) return;
    if (document.hidden) actx.suspend(); else if (soundOn) actx.resume();
  });

  /* ============================================================
   * 第 3 页：烟花引擎
   * ============================================================ */
  const sky = $('#sky'), glow = $('#glow'), fw = $('#fw'), city = $('#city');
  const sctx = sky.getContext('2d'), gctx = glow.getContext('2d'), fx = fw.getContext('2d'), cctx = city.getContext('2d');
  let FW = 0, FH = 0, DPR = 1, SCALE = 1;
  let fwRunning = false;
  let frame = 0;
  const rockets = [];
  const parts = [];
  const flashes = [];
  const MAX_PARTS = 7500;
  let textUntil = 0;

  function fitCanvas(c, ctx) {
    c.width = FW * DPR; c.height = FH * DPR;
    c.style.width = FW + 'px'; c.style.height = FH + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function resizeFinale() {
    FW = innerWidth; FH = innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    SCALE = Math.max(0.6, Math.min(1.3, Math.min(FW, FH) / 720));
    fitCanvas(sky, sctx); fitCanvas(fw, fx); fitCanvas(city, cctx);
    glow.width = Math.max(1, Math.round(FW / 2));
    glow.height = Math.max(1, Math.round(FH / 2));
    drawSky(); drawCity();
  }

  function drawSky() {
    sctx.clearRect(0, 0, FW, FH);
    const n = Math.round(FW * FH / 3200);
    for (let i = 0; i < n; i++) {
      const x = Math.random() * FW, y = Math.random() * FH * 0.85;
      const r = Math.random() < 0.08 ? rand(1.2, 1.8) : rand(0.3, 1);
      sctx.fillStyle = `rgba(255,255,255,${rand(0.2, 0.85)})`;
      sctx.beginPath(); sctx.arc(x, y, r, 0, Math.PI * 2); sctx.fill();
    }
    // 月亮
    const mx = FW * 0.84, my = FH * 0.14, mr = Math.max(18, Math.min(FW, FH) * 0.045);
    const glow = sctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 4);
    glow.addColorStop(0, 'rgba(255,240,210,.35)');
    glow.addColorStop(1, 'rgba(255,240,210,0)');
    sctx.fillStyle = glow;
    sctx.beginPath(); sctx.arc(mx, my, mr * 4, 0, Math.PI * 2); sctx.fill();
    // 在离屏画布上抠出月牙，避免把光晕一起抠掉
    const mc = document.createElement('canvas');
    const ms = Math.ceil(mr * 2 + 4);
    mc.width = mc.height = ms;
    const mg = mc.getContext('2d');
    mg.fillStyle = '#fff4dc';
    mg.beginPath(); mg.arc(ms / 2, ms / 2, mr, 0, Math.PI * 2); mg.fill();
    mg.globalCompositeOperation = 'destination-out';
    mg.beginPath(); mg.arc(ms / 2 + mr * 0.45, ms / 2 - mr * 0.25, mr * 0.9, 0, Math.PI * 2); mg.fill();
    sctx.drawImage(mc, mx - ms / 2, my - ms / 2);
  }

  function drawCity() {
    cctx.clearRect(0, 0, FW, FH);
    // 远景楼
    const layers = [
      { color: '#1a1236', hMin: 0.07, hMax: 0.17, win: 0.12 },
      { color: '#0c0a1d', hMin: 0.05, hMax: 0.13, win: 0.22 }
    ];
    for (const L of layers) {
      let x = -10;
      while (x < FW + 10) {
        const w = rand(28, 80) * SCALE;
        const h = rand(L.hMin, L.hMax) * FH;
        const top = FH - h;
        cctx.fillStyle = L.color;
        cctx.fillRect(x, top, w, h);
        if (Math.random() < 0.15) {
          cctx.fillRect(x + w / 2 - 1, top - 18 * SCALE, 2, 18 * SCALE);
          cctx.fillStyle = 'rgba(255,80,80,.9)';
          cctx.beginPath(); cctx.arc(x + w / 2, top - 18 * SCALE, 2, 0, Math.PI * 2); cctx.fill();
        }
        const gap = 9 * SCALE;
        for (let wy = top + 8; wy < FH - 6; wy += gap) {
          for (let wx = x + 6; wx < x + w - 6; wx += gap * 0.9) {
            if (Math.random() < L.win) {
              cctx.fillStyle = `rgba(255,${Math.round(rand(190, 225))},${Math.round(rand(110, 160))},${rand(0.5, 0.95)})`;
              cctx.fillRect(wx, wy, 3 * SCALE, 4 * SCALE);
            }
          }
        }
        x += w + rand(0, 6);
      }
    }
    const haze = cctx.createLinearGradient(0, FH * 0.75, 0, FH);
    haze.addColorStop(0, 'rgba(255,90,160,0)');
    haze.addColorStop(1, 'rgba(255,90,160,.12)');
    cctx.fillStyle = haze;
    cctx.fillRect(0, FH * 0.75, FW, FH * 0.25);
  }

  // 粒子可选参数：
  //   trail  拖出细碎火星     split/onSplit  定时二次爆炸（cross 十字 / mini 小礼花 / crackle 噼啪）
  //   spin   旋转速度（螺旋） strobe  频闪        hue2   中途变色        flicker 随机闪烁
  //   wobble 萤火虫摆动
  function P(x, y, vx, vy, hue, o = {}) {
    if (parts.length > MAX_PARTS) return;
    const sp = Array.isArray(o.split) ? Math.round(rand(o.split[0], o.split[1])) : (o.split || 0);
    parts.push({
      x, y, px: x, py: y, vx, vy, hue,
      sat: o.sat ?? 100, light: o.light ?? 62,
      alpha: 1, decay: o.decay ?? rand(0.011, 0.019),
      grav: o.grav ?? 0.045, fric: o.fric ?? 0.975,
      w: o.w ?? 2, flicker: !!o.flicker, mode: 'n',
      trail: o.trail || 0, split: sp, onSplit: o.onSplit,
      spin: o.spin || 0, strobe: o.strobe ? Math.floor(rand(0, 8)) : -1,
      hue2: o.hue2, wobble: o.wobble ? rand(0.08, 0.16) : 0, phase: Math.random() * 6.28
    });
  }

  const TYPES = [
    'sphere', 'peony', 'chrysanthemum', 'crossette', 'crackle', 'strobe', 'kamuro',
    'ring', 'doubleRing', 'saturn', 'heart', 'heart', 'star', 'flower', 'smile', 'spiral',
    'palm', 'glitter', 'willow', 'dahlia', 'cluster', 'rainbow', 'chameleon', 'horsetail',
    'firefly', 'double'
  ];

  function launch(o = {}) {
    if (!fwRunning) return;
    const tx = o.x ?? rand(FW * 0.15, FW * 0.85);
    const ty = o.y ?? rand(FH * 0.1, FH * 0.42);
    const sx = o.sx ?? tx + rand(-FW * 0.08, FW * 0.08);
    rockets.push({
      x: sx, y: FH + 10, sx, sy: FH + 10, tx, ty,
      speed: 3.1, trav: 0, trail: [],
      hue: o.hue ?? rand(0, 360),
      type: o.type || pick(TYPES),
      text: o.text, palette: o.palette
    });
    whoosh();
  }

  function clearTextParticles() {
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.mode === 't') {
        p.mode = 'n';
        p.vx = rand(-1.2, 1.2);
        p.vy = rand(-0.6, 0.8);
        p.grav = 0.03;
        p.decay = rand(0.035, 0.06);
      }
    }
  }

  function launchText(text, palette = 'rainbow') {
    const cx = FW / 2, cy = FH * (FW < FH ? 0.3 : 0.32);
    textUntil = performance.now() + 6500;
    launch({ x: cx, y: cy, sx: cx, type: 'text', text, palette, hue: rand(0, 360) });
  }

  function textPoints(text, cx, cy) {
    const maxW = FW * 0.86, maxH = FH * 0.2;
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const font = (fs) => `bold ${fs}px "PingFang SC","Microsoft YaHei","Hiragino Sans GB","Noto Sans SC",sans-serif`;
    let fs = 200;
    g.font = font(fs);
    let w = g.measureText(text).width || 1;
    fs = Math.max(24, Math.min(fs * maxW / w, maxH, 230));
    g.font = font(fs);
    w = g.measureText(text).width;
    c.width = Math.ceil(w + fs * 0.2);
    c.height = Math.ceil(fs * 1.4);
    g.font = font(fs);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fff';
    g.fillText(text, c.width / 2, c.height / 2);
    const data = g.getImageData(0, 0, c.width, c.height).data;
    let step = Math.max(fs < 64 ? 2 : 3, Math.round(fs / 28));
    let pts = [];
    for (;;) {
      pts = [];
      for (let y = 0; y < c.height; y += step) {
        for (let x = 0; x < c.width; x += step) {
          if (data[(y * c.width + x) * 4 + 3] > 128) pts.push({ x: cx - c.width / 2 + x, y: cy - c.height / 2 + y });
        }
      }
      if (pts.length <= 1700 || step > 12) break;
      step++;
    }
    return { pts, w: c.width, step };
  }

  /* ---------- 爆炸形态工具 ---------- */
  // 3D 球面投影：边缘更密，更像真实礼花弹
  function sphere3D(x, y, n, sp, hueFn, o) {
    for (let i = 0; i < n; i++) {
      const z = rand(-1, 1), phi = Math.random() * Math.PI * 2, r = Math.sqrt(1 - z * z);
      const v = sp * rand(0.9, 1.06);
      P(x, y, Math.cos(phi) * r * v, Math.sin(phi) * r * v, hueFn(phi), o);
    }
  }
  function ringBurst(x, y, n, sp, hue, tilt, sq, o) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const vx0 = Math.cos(a) * sp, vy0 = Math.sin(a) * sp * sq;
      P(x, y, vx0 * Math.cos(tilt) - vy0 * Math.sin(tilt), vx0 * Math.sin(tilt) + vy0 * Math.cos(tilt), hue, o);
    }
  }
  function shapeBurst(x, y, pts, k, hueFn, o) {
    for (const [px, py] of pts) P(x, y, px * k, py * k, hueFn(), o);
  }
  function starPoints() {
    const v = [];
    for (let j = 0; j < 10; j++) {
      const a = -Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? 0.42 : 1;
      v.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const pts = [];
    for (let j = 0; j < 10; j++) {
      const [ax, ay] = v[j], [bx, by] = v[(j + 1) % 10];
      for (let m = 0; m < 9; m++) { const t = m / 9; pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]); }
    }
    return pts;
  }
  function flowerPoints() {
    const pts = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const r = 0.34 + 0.66 * Math.pow(Math.abs(Math.sin(3 * a)), 0.78);
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return pts;
  }
  function smilePoints() {
    const pts = [];
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a)]); }
    for (const ex of [-0.36, 0.36]) {
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pts.push([ex + Math.cos(a) * 0.08, -0.3 + Math.sin(a) * 0.1]); }
    }
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.18 + 0.64 * i / 16); pts.push([Math.cos(a) * 0.58, Math.sin(a) * 0.58]); }
    return pts;
  }
  function heartPoints(n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      pts.push([
        16 * Math.pow(Math.sin(t), 3) / 16,
        -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16
      ]);
    }
    return pts;
  }

  function crackleSound(delay = 0.6) {
    if (!actx || !soundOn || document.hidden) return;
    const base = actx.currentTime + delay;
    for (let i = 0; i < 16; i++) {
      const t = base + Math.random() * 0.8;
      const src = actx.createBufferSource();
      src.buffer = noiseBuf;
      const f = actx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = rand(2000, 5000);
      const g = actx.createGain();
      g.gain.setValueAtTime(rand(0.06, 0.18), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      src.connect(f); f.connect(g); g.connect(sfxGain);
      src.start(t, Math.random() * 1.5); src.stop(t + 0.05);
    }
  }

  function doSplit(p) {
    const s = SCALE;
    if (p.onSplit === 'cross') {
      const a0 = Math.atan2(p.vy, p.vx) + Math.PI / 4;
      for (let j = 0; j < 4; j++) {
        const a = a0 + j * Math.PI / 2;
        P(p.x, p.y, Math.cos(a) * 3 * s + p.vx * 0.3, Math.sin(a) * 3 * s + p.vy * 0.3, p.hue,
          { decay: 0.022, light: 72, w: 1.8, trail: 0.2 });
      }
    } else if (p.onSplit === 'mini') {
      const h = rand(0, 360);
      sphere3D(p.x, p.y, 40, 2.8 * s, () => h + rand(-12, 12), { decay: 0.02, light: 66, w: 1.7 });
      flashes.push({ x: p.x, y: p.y, life: 8, max: 8, r: 140 * s, hue: h });
      boom(0.3);
    } else if (p.onSplit === 'crackle') {
      for (let j = 0; j < 5; j++) {
        const a = Math.random() * Math.PI * 2, sp = rand(1, 3) * s;
        P(p.x, p.y, Math.cos(a) * sp, Math.sin(a) * sp, 50, { sat: 20, light: 95, decay: 0.07, w: 1.3, grav: 0.02 });
      }
    }
  }

  function explode(r) {
    const { x, y } = r;
    const hue = r.hue;
    const s = SCALE;
    const jitter = (h, d = 15) => () => h + rand(-d, d);
    boom(r.type === 'text' ? 1.2 : rand(0.6, 1));
    // 局部彩色光晕，避免连发时把整片夜空泛白
    if (flashes.length < 4) {
      flashes.push({ x, y, life: 10, max: 10, r: 190 * s, hue: r.palette === 'gold' ? 42 : hue });
    }

    switch (r.type) {
      case 'peony': {
        const hs = [hue, (hue + 120) % 360, (hue + 240) % 360];
        sphere3D(x, y, Math.round(150 * s + 30), 6.2 * s, () => pick(hs) + rand(-8, 8), {});
        break;
      }
      case 'chrysanthemum': {
        sphere3D(x, y, Math.round(120 * s + 20), 6 * s, jitter(hue), { trail: 0.35, decay: 0.011, w: 1.7, light: 66 });
        break;
      }
      case 'crossette': {
        const n = 22;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, sp = 4.6 * s;
          P(x, y, Math.cos(a) * sp, Math.sin(a) * sp, hue, {
            w: 2.6, light: 72, decay: 0.006, split: [26, 34], onSplit: 'cross', trail: 0.25
          });
        }
        break;
      }
      case 'crackle': {
        sphere3D(x, y, Math.round(90 * s + 20), 5.6 * s, () => rand(38, 52), {
          light: 70, sat: 90, decay: 0.008, split: [28, 60], onSplit: 'crackle', w: 1.8
        });
        crackleSound(0.55);
        break;
      }
      case 'strobe': {
        sphere3D(x, y, Math.round(120 * s + 20), 5.6 * s, () => hue, {
          sat: 15, light: 94, decay: 0.008, grav: 0.035, w: 2.2, strobe: true
        });
        break;
      }
      case 'kamuro': {
        sphere3D(x, y, Math.round(140 * s + 30), 5.4 * s, () => rand(36, 46), {
          sat: 85, light: 66, decay: rand(0.0045, 0.0065), grav: 0.03, fric: 0.982, trail: 0.15, w: 1.8
        });
        break;
      }
      case 'ring': {
        const tilt = rand(0, Math.PI), sq = rand(0.3, 1);
        ringBurst(x, y, 84, 5.4 * s, hue, tilt, sq, { decay: 0.013, grav: 0.03, light: 66 });
        sphere3D(x, y, 30, 1.8 * s, jitter((hue + 180) % 360), { decay: 0.02 });
        break;
      }
      case 'doubleRing': {
        const tilt = rand(0, Math.PI);
        ringBurst(x, y, 70, 5.4 * s, hue, tilt, 0.32, { decay: 0.013, grav: 0.025 });
        ringBurst(x, y, 70, 5.4 * s, (hue + 180) % 360, tilt + Math.PI / 2, 0.32, { decay: 0.013, grav: 0.025 });
        break;
      }
      case 'saturn': {
        sphere3D(x, y, 80, 3 * s, jitter(hue), { decay: 0.014, grav: 0.025 });
        ringBurst(x, y, 96, 6.6 * s, (hue + 60) % 360, rand(-0.5, 0.5), 0.22, { decay: 0.012, grav: 0.02, light: 70, w: 1.8 });
        break;
      }
      case 'star': {
        const h = rand(0, 360);
        shapeBurst(x, y, starPoints(), 6 * s, jitter(h, 8), { decay: 0.012, grav: 0.014, fric: 0.965, light: 66 });
        sphere3D(x, y, 30, 1.5 * s, () => 50, { sat: 40, light: 90, decay: 0.025 });
        break;
      }
      case 'flower': {
        const h = pick([335, 348, 25, 290, 195]);
        shapeBurst(x, y, flowerPoints(), 5.8 * s, jitter(h, 10), { decay: 0.011, grav: 0.014, fric: 0.965, light: 68, w: 2 });
        sphere3D(x, y, 34, 1.4 * s, () => rand(40, 52), { sat: 90, light: 78, decay: 0.018 });
        break;
      }
      case 'smile': {
        shapeBurst(x, y, smilePoints(), 5.6 * s, () => rand(44, 54), { decay: 0.011, grav: 0.012, fric: 0.965, light: 64, w: 2.2 });
        break;
      }
      case 'heart': {
        const hh = rand(330, 360);
        const pts = heartPoints(100);
        shapeBurst(x, y, pts, 5.4 * s, () => hh, { decay: 0.012, grav: 0.018, fric: 0.97, light: 65 });
        shapeBurst(x, y, pts, 3 * s, () => hh, { decay: 0.014, grav: 0.018, fric: 0.97, light: 82, w: 1.4 });
        break;
      }
      case 'spiral': {
        const arms = 6;
        for (let j = 0; j < arms; j++) {
          for (let i = 0; i < 24; i++) {
            const a = (j / arms) * Math.PI * 2 + i * 0.06, sp = (1 + i * 0.22) * s;
            P(x, y, Math.cos(a) * sp, Math.sin(a) * sp, (hue + j * 25) % 360,
              { spin: 0.035, decay: 0.013, grav: 0.012, w: 1.8, light: 66 });
          }
        }
        break;
      }
      case 'willow': {
        sphere3D(x, y, Math.round(130 * s + 20), 4.6 * s, () => rand(36, 48), {
          sat: 90, light: rand(55, 70), decay: rand(0.005, 0.008), grav: 0.03, fric: 0.985, w: 1.6, trail: 0.08
        });
        break;
      }
      case 'glitter': {
        sphere3D(x, y, Math.round(150 * s + 20), 6 * s, () => rand(40, 55), {
          sat: 40, light: 85, decay: rand(0.007, 0.011), flicker: true, w: 1.6, grav: 0.035
        });
        break;
      }
      case 'firefly': {
        const h = rand(48, 120);
        sphere3D(x, y, Math.round(95 * s + 20), 4.4 * s, jitter(h, 25), {
          sat: 85, light: 78, decay: rand(0.0055, 0.009), grav: 0.012, fric: 0.976, flicker: true, wobble: true, w: 2.2
        });
        break;
      }
      case 'palm': {
        const arms = Math.round(rand(7, 11));
        for (let j = 0; j < arms; j++) {
          const a = (j / arms) * Math.PI * 2 + rand(-0.1, 0.1);
          for (let i = 0; i < 14; i++) {
            const sp = (2 + i * 0.38) * s;
            P(x, y, Math.cos(a) * sp, Math.sin(a) * sp, hue + rand(-10, 10),
              { decay: rand(0.009, 0.014), grav: 0.06, w: 2.2, trail: i > 10 ? 0.4 : 0 });
          }
        }
        break;
      }
      case 'dahlia': {
        const n = 40, h2 = (hue + 150) % 360;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05), sp = rand(4, 5.6) * s;
          P(x, y, Math.cos(a) * sp, Math.sin(a) * sp, i % 2 ? hue : h2,
            { w: 3.4, trail: 0.5, decay: 0.012, light: 66 });
        }
        break;
      }
      case 'cluster': {
        const n = 9;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand(-0.2, 0.2), sp = rand(3.2, 4.4) * s;
          P(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 45, {
            w: 3, sat: 30, light: 85, decay: 0.004, grav: 0.03, split: [26, 38], onSplit: 'mini', trail: 0.4
          });
        }
        break;
      }
      case 'rainbow': {
        const off = rand(0, 360);
        sphere3D(x, y, Math.round(160 * s + 30), 6.3 * s, (phi) => (off + phi / (Math.PI * 2) * 360) % 360, { light: 64 });
        break;
      }
      case 'chameleon': {
        const h2 = (hue + rand(120, 200)) % 360;
        sphere3D(x, y, Math.round(140 * s + 20), 6 * s, jitter(hue, 8), { hue2: h2, decay: 0.01, light: 66 });
        break;
      }
      case 'horsetail': {
        const silver = Math.random() < 0.5;
        for (let i = 0; i < 90; i++) {
          P(x, y, rand(-2.2, 2.2) * s, rand(-3.5, -0.5) * s, silver ? 210 : rand(38, 48), {
            sat: silver ? 25 : 90, light: silver ? 88 : 66, grav: 0.07, fric: 0.99,
            decay: rand(0.006, 0.009), trail: 0.3, w: 1.6
          });
        }
        break;
      }
      case 'double': {
        const h2 = (hue + rand(120, 200)) % 360;
        sphere3D(x, y, 100, 6.4 * s, jitter(hue), {});
        sphere3D(x, y, 60, 3 * s, jitter(h2), { light: 72 });
        break;
      }
      case 'text': {
        clearTextParticles();
        const { pts, w, step } = textPoints(r.text, x, y);
        const left = x - w / 2;
        const size = Math.max(1.8, step * 0.65);
        for (const pt of pts) {
          let h, light = 64;
          if (r.palette === 'gold') { h = rand(36, 50); light = rand(60, 72); }
          else if (r.palette === 'pink') { h = rand(328, 358); light = rand(62, 72); }
          else h = (hue + ((pt.x - left) / w) * 300) % 360;
          const a = Math.random() * Math.PI * 2, sp = rand(1, 8) * s;
          parts.push({
            x, y, px: x, py: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            hue: h, sat: 100, light, alpha: 1, decay: 0, grav: 0, fric: 0.98, w: 1.6,
            mode: 't', tx: pt.x, ty: pt.y, ease: rand(0.045, 0.085),
            hold: Math.round(rand(200, 240)), size, seed: Math.random() * 6.28,
            trail: 0, split: 0, spin: 0, strobe: -1, wobble: 0, phase: 0
          });
        }
        sphere3D(x, y, 80, 8 * s, () => rand(0, 360), { decay: 0.02, light: 70 });
        break;
      }
      default: { // sphere
        sphere3D(x, y, Math.round(130 * s + 30), 6.4 * s, jitter(hue, 18), {});
      }
    }
  }

  let lastFrameT = 0;
  function fwLoop(t = 0) {
    if (!fwRunning) return;
    requestAnimationFrame(fwLoop);
    // 高刷屏（120/144Hz）下限制在约 60fps，保证动画速度一致
    if (t - lastFrameT < 15) return;
    lastFrameT = t;
    frame++;

    // 渐隐上一帧，形成拖尾（透明背景，露出星空和渐变）
    fx.globalCompositeOperation = 'destination-out';
    fx.fillStyle = 'rgba(0,0,0,0.26)';
    fx.fillRect(0, 0, FW, FH);
    fx.globalCompositeOperation = 'lighter';

    // 爆炸时局部照亮夜空
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      const k = f.life / f.max;
      const g = fx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      g.addColorStop(0, `hsla(${f.hue},100%,72%,${0.065 * k})`);
      g.addColorStop(0.25, `hsla(${f.hue},100%,65%,${0.03 * k})`);
      g.addColorStop(1, `hsla(${f.hue},100%,55%,0)`);
      fx.fillStyle = g;
      fx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      if (--f.life <= 0) flashes.splice(i, 1);
    }

    // 火箭
    fx.lineCap = 'round';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const dx = r.tx - r.sx, dy = r.ty - r.sy, dist = Math.hypot(dx, dy);
      r.speed = Math.min(r.speed * 1.045, 15);
      r.trav += r.speed;
      r.trail.push([r.x, r.y]);
      if (r.trail.length > 8) r.trail.shift();
      if (r.trav >= dist) {
        r.x = r.tx; r.y = r.ty;
        rockets.splice(i, 1);
        explode(r);
        continue;
      }
      r.x = r.sx + dx * r.trav / dist + Math.sin(frame * 0.5 + i) * 0.6;
      r.y = r.sy + dy * r.trav / dist;
      fx.strokeStyle = `hsla(${r.hue},100%,75%,0.9)`;
      fx.lineWidth = 2.4;
      fx.beginPath();
      fx.moveTo(r.trail[0][0], r.trail[0][1]);
      fx.lineTo(r.x, r.y);
      fx.stroke();
      fx.fillStyle = 'rgba(255,250,235,0.95)';
      fx.beginPath(); fx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); fx.fill();
      P(r.x, r.y, rand(-0.5, 0.5), rand(0.5, 1.6), rand(30, 50), { light: 70, decay: 0.045, grav: 0.02, fric: 0.95, w: 1.2 });
    }

    // 普通粒子（叠加发光）
    let k = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.mode === 't') {
        p.px = p.x; p.py = p.y;
        p.vx *= 0.9; p.vy *= 0.9;
        p.x += (p.tx - p.x) * p.ease + p.vx;
        p.y += (p.ty - p.y) * p.ease + p.vy;
        if (--p.hold <= 0) {
          p.mode = 'n';
          p.vx = rand(-0.6, 0.6); p.vy = rand(-0.4, 0.8);
          p.grav = 0.03; p.fric = 0.98; p.decay = rand(0.008, 0.016);
        }
        parts[k++] = p;
        continue;
      }
      if (p.split && --p.split <= 0) { doSplit(p); continue; }
      p.px = p.x; p.py = p.y;
      if (p.spin) {
        const c = Math.cos(p.spin), sn = Math.sin(p.spin);
        const vx = p.vx * c - p.vy * sn;
        p.vy = p.vx * sn + p.vy * c;
        p.vx = vx;
      }
      if (p.wobble) {
        p.phase += p.wobble;
        p.vx += Math.cos(p.phase) * 0.08;
        p.vy += Math.sin(p.phase * 0.8) * 0.05;
      }
      p.vx *= p.fric; p.vy *= p.fric; p.vy += p.grav;
      p.x += p.vx; p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0 || p.y > FH + 20) continue;
      if (p.hue2 !== undefined && p.alpha < 0.55) { p.hue = p.hue2; p.hue2 = undefined; }
      if (p.trail && Math.random() < p.trail) {
        P(p.x, p.y, p.vx * 0.15 + rand(-0.3, 0.3), p.vy * 0.15 + rand(0, 0.4), p.hue,
          { sat: 70, light: 72, decay: rand(0.04, 0.07), grav: 0.03, fric: 0.94, w: 1 });
      }
      parts[k++] = p;
      if (p.strobe >= 0 && ((frame + p.strobe) & 7) > 2) continue;
      let a = p.alpha;
      if (p.flicker) a *= Math.random() < 0.5 ? 1 : 0.15;
      // 刚炸开时略亮，随后显出高饱和本色
      const L = Math.min(82, p.light + Math.max(0, p.alpha - 0.86) * 80);
      fx.strokeStyle = `hsla(${p.hue},${p.sat}%,${L}%,${a})`;
      fx.lineWidth = p.w * (0.65 + p.alpha * 0.5);
      fx.beginPath();
      fx.moveTo(p.px, p.py);
      fx.lineTo(p.x + 0.01, p.y + 0.01);
      fx.stroke();
    }
    parts.length = k;

    // 文字粒子（实色绘制，保证颜色不过曝）
    fx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.mode !== 't') continue;
      const a = 0.75 + 0.25 * Math.sin(frame * 0.18 + p.seed);
      fx.fillStyle = `hsla(${p.hue},${p.sat}%,${p.light}%,${a})`;
      fx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }

    // 泛光：把画面缩小模糊后叠加回去
    gctx.clearRect(0, 0, glow.width, glow.height);
    gctx.drawImage(fw, 0, 0, glow.width, glow.height);
  }

  /* ============================================================
   * 终章编排
   * ============================================================ */
  let autoTimer = null;
  let cycleTimer = null;

  function salvo() {
    const r = Math.random();
    if (r < 0.35) {
      launch();
    } else if (r < 0.55) { // 左右对称
      const t = pick(TYPES), h = rand(0, 360), dx = rand(FW * 0.15, FW * 0.35), y = rand(FH * 0.12, FH * 0.4);
      launch({ x: FW / 2 - dx, y, type: t, hue: h });
      launch({ x: FW / 2 + dx, y, type: t, hue: h });
    } else if (r < 0.68) { // 中心扇形齐射
      const t = pick(TYPES), h = rand(0, 360);
      for (let i = 0; i < 5; i++) {
        setTimeout(() => launch({ x: FW * (0.14 + 0.18 * i), y: FH * rand(0.14, 0.3), sx: FW / 2, type: t, hue: (h + i * 30) % 360 }), i * 90);
      }
    } else if (r < 0.84) { // 三连发
      for (let i = 0; i < 3; i++) setTimeout(() => launch(), i * rand(120, 260));
    } else { // 从左到右或从右到左扫射
      const t = pick(TYPES), n = 6, ltr = Math.random() < 0.5, h = rand(0, 360);
      for (let i = 0; i < n; i++) {
        setTimeout(() => {
          const f = (i + 0.5) / n;
          launch({ x: FW * (ltr ? f : 1 - f), y: FH * rand(0.15, 0.35), type: t, hue: (h + i * 25) % 360 });
        }, i * 140);
      }
    }
  }

  function autoShow() {
    const step = () => {
      if (!document.hidden && fwRunning) {
        if (performance.now() < textUntil) {
          // 文字展示期间，只在两侧放烟花，不挡字
          if (Math.random() < 0.5) {
            const t = pick(TYPES), h = rand(0, 360), y = rand(FH * 0.15, FH * 0.55);
            launch({ x: FW * rand(0.05, 0.16), y, type: t, hue: h });
            launch({ x: FW * rand(0.84, 0.95), y, type: t, hue: h });
          } else {
            const side = Math.random() < 0.5 ? rand(FW * 0.04, FW * 0.2) : rand(FW * 0.8, FW * 0.96);
            launch({ x: side, y: rand(FH * 0.15, FH * 0.55) });
          }
        } else {
          salvo();
        }
      }
      autoTimer = setTimeout(step, rand(800, 1600));
    };
    step();
  }

  function grandShow() {
    for (let i = 0; i < 14; i++) setTimeout(() => launch(), i * 180);
    setTimeout(() => {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => launch({ x: FW * (0.1 + 0.2 * i), y: FH * rand(0.14, 0.26), sx: FW / 2, type: 'chrysanthemum', hue: i * 72 }), i * 90);
      }
    }, 2700);
    setTimeout(() => {
      for (let i = 0; i < 4; i++) launch({ x: FW * (0.14 + 0.24 * i), y: FH * rand(0.12, 0.2), type: 'kamuro' });
    }, 4300);
    setTimeout(() => launch({ x: FW / 2, y: FH * 0.3, type: 'heart' }), 5600);
  }

  async function typeCard(role) {
    $('#cardTo').textContent = `致 ${TO || role.call}：`;
    const msgEl = $('#cardMsg');
    msgEl.textContent = '';
    $('#card').classList.add('show');
    await sleep(700);
    for (const ch of role.msg) {
      msgEl.textContent += ch;
      await sleep(70);
    }
    const from = $('#cardFrom');
    from.textContent = `—— ${FROM || '想和你一起跨年的我'} · ${NEW_YEAR} 新年快乐`;
    from.classList.add('show');
  }

  function startCountdown() {
    const el = $('#countdown');
    const big = $('#bigCount');
    const target = new Date(NEW_YEAR, 0, 1, 0, 0, 0).getTime();
    let lastSec = null;
    let wasCounting = false;
    const tick = () => {
      const d = target - Date.now();
      if (d <= 0) {
        el.innerHTML = `🎉 ${NEW_YEAR} 已经来啦，新年快乐！`;
        if (wasCounting) {
          wasCounting = false;
          grandShow();
          setTimeout(() => launchText('新年快乐', 'rainbow'), 1200);
        }
        return;
      }
      wasCounting = true;
      const days = Math.floor(d / 864e5);
      const hh = String(Math.floor(d / 36e5) % 24).padStart(2, '0');
      const mm = String(Math.floor(d / 6e4) % 60).padStart(2, '0');
      const ss = String(Math.floor(d / 1e3) % 60).padStart(2, '0');
      el.innerHTML = `距离 ${NEW_YEAR} 还有 <b>${days}</b> 天 <b>${hh}</b>:<b>${mm}</b>:<b>${ss}</b>`;
      // 最后 10 秒，大字倒数
      const sec = Math.ceil(d / 1000);
      if (sec <= 10 && sec !== lastSec) {
        lastSec = sec;
        big.textContent = sec;
        big.classList.remove('pop');
        void big.offsetWidth;
        big.classList.add('pop');
      }
    };
    tick();
    setInterval(tick, 250);
  }

  function startFinale(role) {
    go('p-final');
    initAudio();
    resizeFinale();
    fwRunning = true;
    fwLoop();
    startCountdown();

    const cycle = [String(NEW_YEAR), '新年快乐', role.text];
    const pal = [ 'gold', 'rainbow', role.palette ];

    setTimeout(() => {
      launch({ x: FW * 0.3, y: FH * 0.28, type: 'peony' });
      launch({ x: FW * 0.7, y: FH * 0.28, type: 'peony' });
      setTimeout(() => launch({ x: FW * 0.5, y: FH * 0.24, type: 'chrysanthemum' }), 300);
    }, 200);
    setTimeout(() => startMusic(), 900);
    setTimeout(() => launchText(cycle[0], pal[0]), 1800);
    setTimeout(() => launchText(cycle[1], pal[1]), 9200);
    setTimeout(() => autoShow(), 3200);
    setTimeout(() => typeCard(role), 11500);
    setTimeout(() => launchText(cycle[2], pal[2]), 16800);
    setTimeout(() => {
      $('#actions').classList.add('show');
      $('#tapTip2').classList.add('show');
      setTimeout(() => $('#tapTip2').classList.remove('show'), 6000);
    }, 13000);
    // 之后每隔一段时间轮播文字（避免打断刚放飞的许愿文字）
    setTimeout(() => {
      let idx = 0;
      cycleTimer = setInterval(() => {
        if (document.hidden || performance.now() < textUntil + 1500) return;
        launchText(cycle[idx % cycle.length], pal[idx % pal.length]);
        idx++;
      }, 14000);
    }, 24000);
  }

  // 点击夜空放烟花
  $('#p-final').addEventListener('click', (e) => {
    if (!fwRunning) return;
    if (e.target.closest('button, .card, .wish-box, input')) return;
    launch({ x: e.clientX, y: Math.min(e.clientY, FH * 0.8), sx: e.clientX + rand(-40, 40) });
  });

  $('#btnMore').addEventListener('click', grandShow);
  $('#btnReplay').addEventListener('click', () => location.reload());

  $('#btnSound').addEventListener('click', () => {
    soundOn = !soundOn;
    $('#btnSound').textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) { initAudio(); startMusic(); } else stopMusic();
  });

  /* ---------- 许愿孔明灯 ---------- */
  const wishBox = $('#wishBox');
  const wishInput = $('#wishInput');
  $('#btnWish').addEventListener('click', () => {
    wishBox.classList.add('show');
    wishInput.value = '';
    setTimeout(() => wishInput.focus(), 100);
  });
  $('#wishCancel').addEventListener('click', () => wishBox.classList.remove('show'));
  wishInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#wishGo').click(); });
  $('#wishGo').addEventListener('click', () => {
    const text = wishInput.value.trim() || '新年快乐';
    wishBox.classList.remove('show');
    wishInput.blur();
    // 等手机软键盘收起后再起飞，避免画布高度未恢复
    setTimeout(() => releaseLantern(text), 90);
  });

  function releaseLantern(text) {
    const el = document.createElement('div');
    el.className = 'lantern';
    el.innerHTML = '<div class="l-body">愿</div><div class="l-tag"></div>';
    el.querySelector('.l-tag').textContent = text;
    const startX = rand(FW * 0.25, FW * 0.75);
    const targetY = FH * (FW < FH ? 0.3 : 0.32);
    el.style.left = (startX - 23) + 'px';
    el.style.top = (FH + 10) + 'px';
    $('#p-final').appendChild(el);
    textUntil = performance.now() + 12000;
    const dx = FW / 2 - startX;
    const dy = targetY - (FH + 10) - 30;
    const anim = el.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 0 },
      { opacity: 1, offset: 0.08 },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(.9)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(.75)`, opacity: 1 }
    ], { duration: 5200, easing: 'ease-in-out', fill: 'forwards' });
    anim.onfinish = () => {
      el.remove();
      textUntil = performance.now() + 5500;
      explode({ x: FW / 2, y: targetY, hue: 40, type: 'text', text, palette: 'gold' });
      setTimeout(() => launch({ x: FW / 2 - FW * 0.25, y: targetY - 40, type: 'heart' }), 400);
      setTimeout(() => launch({ x: FW / 2 + FW * 0.25, y: targetY - 40, type: 'heart' }), 700);
    };
  }

  window.addEventListener('resize', () => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    resizeBg();
    if (current === 'p-final') resizeFinale();
  });

  /* ---------- 开始 ---------- */
  go('p-intro');
  setTimeout(typeIntro, 900);
})();
