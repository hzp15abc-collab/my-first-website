/* 纯逻辑模块。经典脚本加载顺序为 levels.js、engine.js。 */
(function (root) {
  'use strict';

  const names = ['粉色', '黄色', '绿色', '蓝色', '紫色', '橙色', '青色', '红色', '墨蓝色', '棕色'];
  const layouts = new WeakMap();
  const decks = root.PuzzleDeck;
  const solutions = new Map();
  const day = 86400000;

  // 题库只存色块。每行放一名英雄，列、色区和上一行的斜邻位置都用位掩码排除。
  function findSolution(size, regions) {
    const all = (1 << size) - 1;
    const answer = Array(size);
    function visit(row, columns, areas, last) {
      if (row === size) return true;
      let free = all & ~(columns | (last << 1) | (last >>> 1));
      while (free) {
        const bit = free & -free;
        free ^= bit;
        const x = 31 - Math.clz32(bit);
        const area = 1 << regions[row * size + x];
        if (areas & area) continue;
        answer[row] = x;
        if (visit(row + 1, columns | bit, areas | area, bit)) return true;
      }
      return false;
    }
    if (!visit(0, 0, 0, 0)) throw new Error('题目无解，请检查关卡数据。');
    return answer;
  }

  function unpack(code) {
    const size = Math.sqrt(code.length);
    const regions = Array.from(code, Number);
    const difficulty = size <= 5 ? '入门' : size === 6 ? '简单' : size === 7 ? '进阶' : size === 8 ? '困难' : '高手';
    if (!solutions.has(code)) solutions.set(code, findSolution(size, regions));
    return { size, regions, solution: solutions.get(code).slice(), difficulty };
  }

  function getLevel(number) {
    if (!Number.isInteger(number) || number < 1 || number > decks.classic.length) {
      throw new RangeError('关卡号超出范围。');
    }
    return unpack(decks.classic[number - 1]);
  }

  // 使用设备本地日期的年月日。换算成 UTC 日序，去掉夏令时导致的天数误差。
  function localDay(date) {
    let y, m, d;
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      [y, m, d] = date.split('-').map(Number);
    } else if (date instanceof Date) {
      y = date.getFullYear();
      m = date.getMonth() + 1;
      d = date.getDate();
    } else {
      throw new TypeError('挑战日期应为 YYYY-MM-DD 或 Date。');
    }
    const instant = Date.UTC(y, m - 1, d);
    const check = new Date(instant);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
      throw new RangeError('无效日期。');
    }
    return instant / day;
  }

  function getChallenge(mode, date = new Date()) {
    if (!['daily', 'weekly', 'master'].includes(mode)) throw new RangeError('未知挑战类型。');
    const list = decks[mode];
    // 1970-01-01 是周四，向前 3 天对齐周一。
    const ordinal = localDay(date);
    const sequence = mode === 'weekly' ? Math.floor((ordinal + 3) / 7) : ordinal;
    const board = unpack(list[((sequence % list.length) + list.length) % list.length]);
    if (mode === 'daily') board.difficulty = '中等';
    return board;
  }

  function layout(board) {
    if (layouts.has(board)) return layouts.get(board);
    const { size: n, regions } = board;
    const ids = Array.from({ length: n * n }, (_, i) => i);
    // 区、行、列共 3n 个集合。每格在这三个集合中各出现一次。
    const group = ids.map(i => [regions[i], n + Math.floor(i / n), 2 * n + i % n]);
    const conflicts = ids.map(i => Uint8Array.from(ids, j => {
      const dy = Math.abs(group[i][1] - group[j][1]);
      const dx = Math.abs(group[i][2] - group[j][2]);
      return regions[i] === regions[j] || dx === 0 || dy === 0 || (dx === 1 && dy === 1);
    }));
    const position = i => '第' + (Math.floor(i / n) + 1) + '行第' + (i % n + 1) + '列';
    const label = g => g < n ? names[g] + '区' : g < 2 * n ? '第' + (g - n + 1) + '行' : '第' + (g - 2 * n + 1) + '列';
    const meta = { n, ids, group, conflicts, position, label };
    layouts.set(board, meta);
    return meta;
  }

  function result(type, cells, reason, rule) {
    return { type, cells, reason, rule };
  }

  // 同一轮只展示一条能复核的推理。试推时复用此函数，禁止读取答案。
  function deduce(meta, states) {
    const { n, ids, group, conflicts, position, label } = meta;
    const found = ids.filter(i => states[i] === 2);
    if (found.length === n) return null;
    const open = ids.filter(i => states[i] === 0);
    const placed = new Uint8Array(3 * n);
    for (const i of found) {
      const cells = open.filter(j => conflicts[i][j]);
      if (cells.length) {
        return result('mark', cells, position(i) + '已有人。同行、同列、同色和相邻格都可排除。', 'placed');
      }
      for (const g of group[i]) placed[g] = 1;
    }

    const options = Array.from({ length: 3 * n }, () => []);
    for (const i of open) for (const g of group[i]) options[g].push(i);
    let forced = -1;
    for (let g = 0; g < 3 * n; g++) {
      if (placed[g]) continue;
      if (!options[g].length) return { type: 'conflict', group: g };
      if (forced < 0 && options[g].length === 1) forced = g;
    }
    if (forced >= 0) {
      const i = options[forced][0];
      return result('find', [i], label(forced) + '只剩一个位置，英雄就在' + position(i) + '。', 'only');
    }

    // 若一个集合的候选都挤在另一个集合内，后者剩余的位置就不能再放英雄。
    for (let g = 0; g < 3 * n; g++) {
      const cells = options[g];
      if (placed[g]) continue;
      for (const h of group[cells[0]]) {
        if (h === g || options[h].length === cells.length) continue;
        if (!cells.every(i => group[i].includes(h))) continue;
        const targets = options[h].filter(i => !group[i].includes(g));
        return result('mark', targets, label(g) + '的英雄必在' + label(h) + '，可排除' + label(h) + '的其他格。', 'locked');
      }
    }

    // 候选不必在同一行或列，只要某个格子挡住了集合内所有位置，就能排除它。
    for (let g = 0; g < 3 * n; g++) {
      if (placed[g]) continue;
      const pool = options[g];
      const blocked = open.filter(i => !group[i].includes(g) && pool.every(j => conflicts[i][j]));
      if (blocked.length) {
        return result('mark', blocked, '高亮格中任意一格有人，都会挡住' + label(g) + '的全部候选。', 'blocked');
      }
    }

    // 两个或三个集合只能占用同样数量的行、列或色区。
    for (const count of [2, 3]) {
      for (let axis = 0; axis < 3; axis++) {
        const pool = [];
        for (let g = axis * n; g < (axis + 1) * n; g++) if (!placed[g]) pool.push(g);
        if (pool.length <= count) continue;
        for (let other = 0; other < 3; other++) {
          if (other === axis) continue;
          const subset = matchingGroups(pool, count, axis, other, options, group, label);
          if (subset) return subset;
        }
      }
    }
    return { type: 'stuck', open, options };
  }

  function matchingGroups(pool, count, axis, other, options, group, label) {
    const partners = pool.map(g => Array.from(new Set(options[g].map(i => group[i][other]))));
    function take(at, chosen, occupied) {
      if (chosen.length === count) {
        if (occupied.length !== count) return null;
        const cells = occupied.flatMap(h => options[h].filter(i => !chosen.includes(group[i][axis])));
        if (!cells.length) return null;
        const pair = chosen.map(label).join('、') + '占满' + occupied.map(label).join('、');
        return result('mark', cells, pair + '，可排除这几处的其他格。', 'subset');
      }
      const bound = pool.length - count + chosen.length;
      for (let i = at; i <= bound; i++) {
        if (partners[i].length > count) continue;
        const next = Array.from(new Set(occupied.concat(partners[i])));
        if (next.length > count) continue;
        const hit = take(i + 1, chosen.concat(pool[i]), next);
        if (hit) return hit;
      }
      return null;
    }
    return take(0, [], []);
  }

  function probe(meta, states, stuck) {
    const { group, position, label } = meta;
    const weight = i => Math.min(...group[i].map(g => stuck.options[g].length));
    const open = stuck.open.slice().sort((a, b) => weight(a) - weight(b));
    for (const i of open) {
      const test = Array.from(states);
      test[i] = 2;
      for (let step = 0; step < test.length; step++) {
        const inferred = deduce(meta, test);
        if (!inferred || inferred.type === 'stuck') break;
        if (inferred.type === 'conflict') {
          return result('mark', [i], '若' + position(i) + '有人，推下去会让' + label(inferred.group) + '无处可放。', 'probe');
        }
        for (const j of inferred.cells) test[j] = inferred.type === 'find' ? 2 : 1;
      }
    }
    return null;
  }

  function suggest(board, states) {
    const { size: n, solution } = board;
    const meta = layout(board);
    // 先纠正误划，避免在错误假设上继续推理。翻错的红叉不是玩家标记，不能撤销。
    for (let r = 0; r < n; r++) {
      const i = r * n + solution[r];
      if (states[i] === 1) {
        return result('unmark', [i], meta.position(i) + '的叉会让这盘无解。先撤掉这个标记。', 'correction');
      }
    }
    const next = deduce(meta, states);
    if (!next || next.type === 'conflict') return null;
    if (next.type !== 'stuck') return next;
    const contradiction = probe(meta, states, next);
    if (contradiction) return contradiction;
    // 自定义棋盘或玩家自行改标记时的兜底。内置题目会在生成时逐步验算。
    const i = next.open.find(j => solution[Math.floor(j / n)] !== j % n);
    if (i === undefined) return null;
    return result('mark', [i], '排查余下组合后，' + meta.position(i) + '无法同时满足全部规则。', 'combination');
  }

  root.Puzzle = Object.freeze({ getLevel, getChallenge, suggest });
})(globalThis);
