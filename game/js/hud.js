// 화면 위에 겹쳐 그리는 정보. 솜(체력), 온기, 스킬, 물건, 대화창
const Hud = {
  slot(x, y, icon, key, { ready = true, fill = 0, count, bright = false }) {
    View.rect(x, y, 26, 26, bright ? "#ffc65a" : "#4a4a78");
    View.rect(x + 1, y + 1, 24, 24, "#12112a");
    View.sprite(icon, x + 13, y + 13, { alpha: ready ? 1 : 0.35, glow: 0 });
    if (fill > 0) View.rect(x + 1, y + 1, 24, 24 * fill, "#05050f", 0.72);
    View.rect(x + 7, y + 23, 13, 12, ready ? "#fff2d8" : "#5a5878");
    View.text(key, x + 14, y + 23, 9, "#2a1c38", { align: "center" });
    if (count !== undefined) View.text(String(count), x + 24, y + 1, 9, count ? "#ffe0a0" : "#6a688a", { align: "right", shadow: "#05050f" });
  },

  play(game) {
    const { nubi } = game;
    View.rect(6, 6, Math.max(130, 16 + nubi.full * 18), 38, "#0a0918", 0.55);
    for (let i = 0; i < nubi.full; i++) View.sprite(i < nubi.hearts ? "puff" : "puff_empty", 20 + i * 18, 20 + (i < nubi.hearts && nubi.hearts === 1 ? Math.sin(game.time * 12) : 0), { glow: 0 });
    View.rect(12, 34, 92, 7, "#0a0918");
    const full = nubi.warmth >= 100;
    View.rect(13, 35, 90 * (nubi.warmth / 100), 5, full && Math.floor(game.time * 6) % 2 ? "#fff0b8" : "#ff9a3c");
    View.text("온기", 109, 32, 9, "#ffd8a0", { shadow: "#0a0918" });
    View.sprite(`soul${Math.floor(game.time * 7) % 4}`, 598, 28, { glow: 0.5 });
    View.text(String(game.freed), 610, 14, 14, "#ffe0b0", { shadow: "#0a0918" });

    if (LEVEL.memories.length) {
      View.sprite("memory", 598, 48, { glow: 0.4 });
      View.text(`${game.found.size}/${LEVEL.memories.length}`, 610, 41, 11, "#d8e8ff", { shadow: "#0a0918" });
    }

    // 위나 아래를 누르고 있으면 그 방향의 기술로 바뀌어 보입니다.
    const { up, down } = input.down;
    const { wait, onGround } = nubi;
    const cool = (name) => ({ ready: wait[name] <= 0, fill: wait[name] / TUNE.waits[name] });
    this.slot(12, 318, up ? "skill_q_up" : down && !onGround ? "skill_q_down" : "skill_q", "Q", { ready: !nubi.needleAway });
    if (up) this.slot(42, 318, "skill_w_up", "W", nubi.learned.rain ? cool("rain") : { ready: false });
    else if (down) this.slot(42, 318, "skill_w_down", "W", cool("trap"));
    else this.slot(42, 318, "skill_w", "W", cool("w"));
    if (up) this.slot(72, 318, "skill_e_up", "E", nubi.learned.weight ? cool("weight") : { ready: false });
    else if (down) this.slot(72, 318, "skill_e_down", "E", cool("decoy"));
    else this.slot(72, 318, "skill_e", "E", { ...(nubi.shield > 0 ? {} : cool("e")), bright: nubi.shield > 0 });
    this.slot(102, 318, "skill_r", "R", { ready: full, fill: 1 - nubi.warmth / 100, bright: full });
    for (let i = 0; i < 4; i++) this.slot(510 + i * 30, 318, `item${i + 1}`, String(i + 1), { ready: nubi.items[i] > 0, count: nubi.items[i] });

    const boss = game.foes.find((f) => f.boss && !["wait", "good"].includes(f.state));
    if (boss) {
      View.text(TEXT.names[boss.id], 320, 14, 14, "#d8ecff", { align: "center", shadow: "#05050f" });
      View.rect(199, 34, 242, 8, "#05050f");
      View.rect(200, 35, 240 * (boss.hp / boss.full), 6, "#2f7fe0");
      View.rect(200, 35, 240 * (boss.hp / boss.full), 2, "#8fd4ff");
    }
    if (game.notice.time > 0) {
      const alpha = Math.min(1, game.notice.time * 2);
      const wide = View.width(game.notice.text, 11) + 20;
      View.rect(320 - wide / 2, 56, wide, 21, "#0a0918", alpha * 0.7);
      View.text(game.notice.text, 320, 58, 11, "#ffe8c0", { align: "center", alpha });
    }
  },

  hints(game, camera) {
    for (const hint of LEVEL.hints) {
      const away = Math.abs(game.nubi.x - hint.x);
      const alpha = Math.max(0, Math.min(1, (190 - away) / 60));
      if (alpha <= 0) continue;
      const width = hint.keys.reduce((sum, k) => sum + Math.max(15, View.width(k, 9) + 9) + 3, 0) + 4 + View.width(hint.text, 11);
      let x = Math.round(hint.x - camera - width / 2);
      View.g.save();
      View.rect(x - 7, hint.y - 6, width + 14, 28, "#0a0918", 0.62 * alpha);
      if (alpha > 0.5) {
        for (const key of hint.keys) x += View.key(key, x, hint.y) + 3;
        View.text(hint.text, x + 4, hint.y + 1, 11, "#fff2d8");
      }
      View.g.restore();
    }
  },

  prompt(text, x, y) {
    const w = View.width(text, 11) + 14;
    x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
    View.rect(x - w / 2, y, w, 19, "#fff2d8");
    View.rect(x - w / 2, y + 17, w, 2, "#d89a5a");
    View.text(text, x + 1, y + 2, 11, "#3a2038", { align: "center" });
  },

  talk(talk, time) {
    const [who, line] = talk.lines[talk.index];
    View.rect(70, 60, 500, 72, "#0a0918", 0.94);
    View.rect(70, 60, 500, 1, Bosses[who] && !talk.kind ? "#6cc3f5" : "#ffb45c");
    View.text(TEXT.names[who], 86, 68, 11, "#ffc878");
    const rows = [];
    let row = "";
    for (const word of line.split(" ")) {
      if (View.width(`${row} ${word}`, 14) > 464 && row) {
        rows.push(row);
        row = word;
      } else row = row ? `${row} ${word}` : word;
    }
    rows.push(row);
    let left = Math.floor(talk.shown);
    rows.forEach((text, i) => {
      View.text(text.slice(0, Math.max(0, left)), 86, 85 + i * 19, 14, "#fff6e8");
      left -= text.length;
    });
    if (talk.shown >= line.length && Math.floor(time * 3) % 2) View.text("Enter", 558, 115, 9, "#a8a0c0", { align: "right" });
  },

  legend(y) {
    const groups = [
      [["←", "→"], "이동"], [["Space"], "점프 두 번 · 활강"], [["Shift"], "구르기"], [["↑"], "대화 · 꿰매기"],
      [["Q", "W", "E", "R"], "스킬"], [["1", "2", "3", "4"], "아이템"], [["P"], "멈춤"], [["M"], "소리"],
    ];
    const wide = (keys, text) => keys.reduce((sum, k) => sum + Math.max(15, View.width(k, 9) + 9) + 2, 0) + 4 + View.width(text, 11);
    for (const [r, list] of [groups.slice(0, 4), groups.slice(4)].entries()) {
      const total = list.reduce((sum, [k, t]) => sum + wide(k, t) + 20, -20);
      let x = Math.round(320 - total / 2);
      for (const [keys, text] of list) {
        for (const key of keys) x += View.key(key, x, y + r * 26) + 2;
        View.text(text, x + 4, y + r * 26 + 1, 11, "#e8dcf0", { shadow: "#0a0918" });
        x += View.width(text, 11) + 24;
      }
    }
  },
};
