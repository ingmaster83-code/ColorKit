TK.tool('apca-contrast-calculator', {
  inputs: [{ id: 'in', label: ['글자색 배경색 쌍 (한 줄에 하나, 공백이나 쉼표로 구분)', 'Text and background colour pairs (one per line, separated by space or comma)'], rows: 7, sample: '#1A1A2E #FFFFFF\n#767676 #FFFFFF\n#FFFFFF #0066CC\n#777777 #EEEEEE\nrgb(255 255 255 / 0.6) #1E3A8A\nhsl(210 80% 40%), white' }],
  options: [
    { id: 'target', type: 'select', label: ['목표 Lc (글자 크기·굵기에 맞게)', 'Target Lc (for the text size / weight)'], choices: [['90', ['Lc 90 — 본문 권장 (작은 글자까지)', 'Lc 90 - preferred body text']], ['75', ['Lc 75 — 본문 최소 (16~18px 일반)', 'Lc 75 - minimum body text (16-18px regular)']], ['60', ['Lc 60 — 큰 글자·중요 콘텐츠 (24px 일반 / 16px 굵게)', 'Lc 60 - large or important content (24px regular / 16px bold)']], ['45', ['Lc 45 — 큰 제목 (36px 일반 / 24px 굵게)', 'Lc 45 - large headlines (36px regular / 24px bold)']], ['30', ['Lc 30 — 비텍스트·장식 요소 최소', 'Lc 30 - minimum for non-text / spot elements']]], default: '75' },
    { id: 'fix', type: 'checkbox', label: ['목표에 못 미치면 글자색 명도 조정안 제시', 'Suggest a text colour adjustment when below target'], default: true }
  ],
  outputs: [{ id: 'table', label: ['대비 결과', 'Contrast results'], kind: 'table' }, { id: 'issues', label: ['참고', 'Notes'], kind: 'list' }],
  run: function (v, o, t) {
    var NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', lime: '#00ff00', blue: '#0000ff', yellow: '#ffff00', cyan: '#00ffff', magenta: '#ff00ff', gray: '#808080', grey: '#808080', silver: '#c0c0c0', maroon: '#800000', olive: '#808000', purple: '#800080', teal: '#008080', navy: '#000080', orange: '#ffa500', pink: '#ffc0cb', transparent: '#00000000' };
    function parseColor(s) {
      s = String(s).trim().toLowerCase();
      if (NAMED[s]) s = NAMED[s];
      var m = /^#([0-9a-f]{3,8})$/.exec(s);
      if (m) {
        var h = m[1];
        if (h.length === 3 || h.length === 4) h = h.split('').map(function (c) { return c + c; }).join('');
        if (h.length !== 6 && h.length !== 8) return null;
        return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
      }
      m = /^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
      if (m) { var f = function (x) { return /%$/.test(x) ? Math.round(parseFloat(x) * 2.55) : Math.round(parseFloat(x)); }; var a = m[4] === undefined ? 1 : (/%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4])); return { r: Math.min(255, f(m[1])), g: Math.min(255, f(m[2])), b: Math.min(255, f(m[3])), a: a }; }
      m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
      if (m) { var rgb = hsl2rgb(+m[1], +m[2] / 100, +m[3] / 100); return { r: rgb[0], g: rgb[1], b: rgb[2], a: m[4] === undefined ? 1 : (/%$/.test(m[4]) ? parseFloat(m[4]) / 100 : parseFloat(m[4])) }; }
      return null;
    }
    function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360; var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r, g, b; if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; } else if (h < 180) { r = 0; g = c; b = x; } else if (h < 240) { r = 0; g = x; b = c; } else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; } return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]; }
    function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn; if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; } return [h, s, l]; }
    function hex(c) { return '#' + [c.r, c.g, c.b].map(function (x) { return ('0' + Math.max(0, Math.min(255, Math.round(x))).toString(16)).slice(-2); }).join('').toUpperCase(); }
    /* APCA-W3 0.0.98G-4g (SAPC-8) */
    function Y(c) { return 0.2126729 * Math.pow(c.r / 255, 2.4) + 0.7151522 * Math.pow(c.g / 255, 2.4) + 0.0721750 * Math.pow(c.b / 255, 2.4); }
    function apca(txt, bg) {
      var ty = Y(txt), by = Y(bg), blkThrs = 0.022, blkClmp = 1.414;
      ty = ty >= blkThrs ? ty : ty + Math.pow(blkThrs - ty, blkClmp); by = by >= blkThrs ? by : by + Math.pow(blkThrs - by, blkClmp);
      if (Math.abs(by - ty) < 0.0005) return 0;
      var sapc, out;
      if (by > ty) { sapc = (Math.pow(by, 0.56) - Math.pow(ty, 0.57)) * 1.14; out = sapc < 0.1 ? 0 : sapc - 0.027; }
      else { sapc = (Math.pow(by, 0.65) - Math.pow(ty, 0.62)) * 1.14; out = sapc > -0.1 ? 0 : sapc + 0.027; }
      return out * 100;
    }
    function wcagLum(c) { function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
    function wcag(a, b) { var l1 = wcagLum(a), l2 = wcagLum(b), hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + 0.05) / (lo + 0.05); }
    var target = Number(o.target) || 75, rows = [], notes = [], bad = 0, lines = String(v['in'] || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) throw new Error(t('색 쌍을 입력하세요', 'Enter at least one colour pair'));
    lines.slice(0, 200).forEach(function (line, idx) {
      var parts = line.replace(/\s*\/\s*/g, '/').match(/(?:rgba?|hsla?)\([^)]*\)|#[0-9a-fA-F]{3,8}|[A-Za-z]+/g) || [];
      if (parts.length < 2) { rows.push([line, '—', '—', '—', '—', '⛔ ' + t('색 2개가 필요합니다', 'two colours needed'), '']); bad++; return; }
      var fg = parseColor(parts[0].replace('/', ' / ')), bg = parseColor(parts[1].replace('/', ' / '));
      if (!fg || !bg) { rows.push([line, '—', '—', '—', '—', '⛔ ' + t('색을 해석할 수 없습니다: ' + (!fg ? parts[0] : parts[1]), 'cannot parse: ' + (!fg ? parts[0] : parts[1])), '']); bad++; return; }
      if (bg.a < 1) { bg = { r: bg.r * bg.a + 255 * (1 - bg.a), g: bg.g * bg.a + 255 * (1 - bg.a), b: bg.b * bg.a + 255 * (1 - bg.a), a: 1 }; if (idx === 0) notes.push('ℹ️ ' + t('투명한 배경은 흰색 위에 올린 것으로 계산합니다', 'A translucent background is composited over white')); }
      var fgOrig = fg;
      if (fg.a < 1) fg = { r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 };
      var lc = apca(fg, bg), ratio = wcag(fg, bg), abs = Math.abs(lc);
      var level = abs >= 90 ? t('본문 권장 (Lc 90+)', 'Preferred body (Lc 90+)') : abs >= 75 ? t('본문 최소 (Lc 75+)', 'Minimum body (Lc 75+)') : abs >= 60 ? t('큰 글자·콘텐츠 (Lc 60+)', 'Large / content text (Lc 60+)') : abs >= 45 ? t('큰 제목 (Lc 45+)', 'Large headlines (Lc 45+)') : abs >= 30 ? t('비텍스트만 (Lc 30+)', 'Non-text only (Lc 30+)') : abs >= 15 ? t('사실상 읽기 어려움 (Lc 15+)', 'Barely visible (Lc 15+)') : t('읽을 수 없음', 'Unreadable');
      var wc = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large' : t('실패', 'fail');
      var verdict = abs >= target ? '✅ ' + t('목표 충족', 'meets target') : '⛔ ' + t('목표 Lc ' + target + ' 미달', 'below target Lc ' + target);
      if (abs < target) bad++;
      var sugg = '—';
      if (o.fix && abs < target) {
        var hsl = rgb2hsl(fg.r, fg.g, fg.b), bgLight = Y(bg) > 0.18, found = null;
        for (var step = 0; step <= 100 && !found; step++) {
          var l = bgLight ? hsl[2] - step / 100 : hsl[2] + step / 100; if (l < 0 || l > 1) break;
          var rgb = hsl2rgb(hsl[0], hsl[1], l), cand = { r: rgb[0], g: rgb[1], b: rgb[2], a: 1 };
          if (Math.abs(apca(cand, bg)) >= target) found = cand;
        }
        if (!found) { var ext = bgLight ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 }; found = Math.abs(apca(ext, bg)) >= target ? ext : null; }
        sugg = found ? hex(found) + ' (Lc ' + Math.abs(apca(found, bg)).toFixed(1) + ')' : t('이 배경에서는 목표 달성 불가 — 배경을 바꾸세요', 'Unreachable on this background; change the background');
      }
      rows.push([hex(fgOrig) + (fgOrig.a < 1 ? ' @' + Math.round(fgOrig.a * 100) + '%' : '') + ' on ' + hex(bg), (lc >= 0 ? '+' : '') + lc.toFixed(1), lc >= 0 ? t('어두운 글자/밝은 배경', 'dark on light') : t('밝은 글자/어두운 배경', 'light on dark'), level, ratio.toFixed(2) + ' : 1 (' + wc + ')', verdict, sugg]);
    });
    notes.push('ℹ️ ' + t('APCA(Lc)는 WCAG 3 초안의 지각 기반 대비 방식입니다. 현재 법적·규정 기준은 여전히 WCAG 2.x 대비율(4.5:1, 3:1)이므로 둘을 함께 확인하세요', 'APCA (Lc) is the perception-based contrast method of the WCAG 3 draft. Legal and compliance requirements still use WCAG 2.x ratios (4.5:1, 3:1), so check both'));
    notes.push('ℹ️ ' + t('Lc 부호는 극성입니다 (+는 밝은 배경 위 어두운 글자, −는 어두운 배경 위 밝은 글자). 판정은 절댓값으로 합니다. 글자 크기·굵기에 따른 기준은 같은 Lc 라도 달라집니다', 'The sign of Lc is polarity (+ dark text on light, − light text on dark); judge by the absolute value. Required Lc also depends on font size and weight'));
    notes.push('ℹ️ ' + t('버전: APCA-W3 0.0.98G-4g 상수. 조정안은 색조·채도를 유지하고 명도만 바꾼 값입니다', 'Version: APCA-W3 0.0.98G-4g constants. Suggestions keep hue and saturation and change only lightness'));
    return { _status: bad ? { ok: 'info', msg: t('⚠️ ' + lines.length + '쌍 중 ' + bad + '쌍이 목표 Lc ' + target + ' 에 미달', '⚠️ ' + bad + ' of ' + lines.length + ' pair(s) below target Lc ' + target) } : t('✅ ' + lines.length + '쌍 모두 목표 Lc ' + target + ' 충족', '✅ All ' + lines.length + ' pair(s) meet target Lc ' + target), table: { head: [['색 조합', 'Colours'], ['APCA Lc', 'APCA Lc'], ['극성', 'Polarity'], ['APCA 등급', 'APCA level'], ['WCAG 2 대비율', 'WCAG 2 ratio'], ['판정', 'Verdict'], ['글자색 조정안', 'Suggested text colour']], rows: rows }, issues: notes };
  }
});
