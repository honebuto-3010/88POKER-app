const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const rollBtn = document.getElementById("rollBtn");
const battleBtn = document.getElementById("battleBtn");
const nextBtn = document.getElementById("nextBtn");
const titleBackBtn = document.getElementById("titleBackBtn");
const modalBookBtn = document.getElementById("modalBookBtn");
const messageText = document.getElementById("messageText");
const templeNumberEl = document.getElementById("templeNumber");
const templeNameEl = document.getElementById("templeName");

// save.js と共有するグローバル変数
let currentStageIndex = 0;
let collectedGoshuin = [];

// ゲーム状態
let rollCount = 0;
let isRolling = false;
let gamePhase = "player"; // "player" | "result"
let hasGoshuin = false;

// プレイヤーと鬼のサイコロ
let playerDice = [
    { value: 1, locked: false, x: 0, y: 295, size: 52 },
    { value: 2, locked: false, x: 0, y: 295, size: 52 },
    { value: 3, locked: false, x: 0, y: 295, size: 52 },
    { value: 4, locked: false, x: 0, y: 295, size: 52 },
    { value: 5, locked: false, x: 0, y: 295, size: 52 }
];

let oniDice = [
    { value: 1, locked: false, x: 0, y: 115, size: 42 },
    { value: 1, locked: false, x: 0, y: 115, size: 42 },
    { value: 1, locked: false, x: 0, y: 115, size: 42 },
    { value: 1, locked: false, x: 0, y: 115, size: 42 },
    { value: 1, locked: false, x: 0, y: 115, size: 42 }
];

// 横一列に並べる座標計算
function layoutDice(list, size, gap) {
    const totalW = list.length * size + (list.length - 1) * gap;
    const startX = (canvas.width - totalW) / 2;
    list.forEach((d, i) => {
        d.x = startX + i * (size + gap);
    });
}
layoutDice(playerDice, 52, 12);
layoutDice(oniDice, 42, 10);

// 県名に合わせてCSSテーマ（徳島・高知・愛媛・香川）を切り替える
function updateThemeByPrefecture(pref) {
    document.body.classList.remove("theme-tokushima", "theme-kochi", "theme-ehime", "theme-kagawa");
    if (pref === "徳島") document.body.classList.add("theme-tokushima");
    else if (pref === "高知") document.body.classList.add("theme-kochi");
    else if (pref === "愛媛") document.body.classList.add("theme-ehime");
    else if (pref === "香川") document.body.classList.add("theme-kagawa");
}

// 次の札所（ステージ）の初期化
function initNextStage() {
    const temple = TEMPLES[currentStageIndex] || TEMPLES[0];

    // ヘッダーとテーマを更新
    templeNumberEl.textContent = `第 ${temple.id} 番札所`;
    templeNameEl.textContent = `【${temple.name}】`;
    updateThemeByPrefecture(temple.prefecture);

    // サイコロと状態をリセット
    rollCount = 0;
    gamePhase = "player";
    hasGoshuin = false;
    playerDice.forEach(d => { d.locked = false; d.value = 1; });

    rollBtn.style.display = "block";
    rollBtn.disabled = false;
    rollBtn.textContent = "▶ サイコロを振る (残り3回)";
    battleBtn.style.display = "none";
    nextBtn.style.display = "none";
    messageText.textContent = `${temple.name}の仁王が 勝負を 挑んできた！`;

    draw();
}

// 役の判定（強さランク ＋ 同じ役同士の数字比較用 score も返す）
function evaluateHand(dice) {
    const values = dice.map(d => d.value);
    const counts = {};
    values.forEach(v => counts[v] = (counts[v] || 0) + 1);

    // 個数が多い順、同じ個数なら数字が大きい順に並べる
    const sortedEntries = Object.entries(counts)
        .map(([val, cnt]) => ({ val: Number(val), cnt }))
        .sort((a, b) => b.cnt - a.cnt || b.val - a.val);

    const uniqueSorted = [...new Set(values)].sort((a, b) => a - b).join("");
    const mainVal = sortedEntries[0].val;

    if (sortedEntries[0].cnt === 5) return { rank: 7, score: mainVal, name: `${mainVal}のファイブカード！` };
    if (sortedEntries[0].cnt === 4) return { rank: 6, score: mainVal, name: `${mainVal}のフォーカード！` };
    if (sortedEntries[0].cnt === 3 && sortedEntries[1].cnt === 2) return { rank: 5, score: mainVal, name: `${mainVal}のフルハウス！` };
    if (uniqueSorted === "12345") return { rank: 4, score: 5, name: "ストレート(1-5)！" };
    if (uniqueSorted === "23456") return { rank: 4, score: 6, name: "ストレート(2-6)！" };
    if (sortedEntries[0].cnt === 3) return { rank: 3, score: mainVal, name: `${mainVal}のスリーカード` };
    if (sortedEntries[0].cnt === 2 && sortedEntries[1].cnt === 2) {
        const highPair = Math.max(sortedEntries[0].val, sortedEntries[1].val);
        const lowPair = Math.min(sortedEntries[0].val, sortedEntries[1].val);
        return { rank: 2, score: highPair * 10 + lowPair, name: `${highPair}と${lowPair}のツーペア` };
    }
    if (sortedEntries[0].cnt === 2) return { rank: 1, score: mainVal, name: `${mainVal}のワンペア` };
    return { rank: 0, score: Math.max(...values), name: `ブタ（最大${Math.max(...values)}）` };
}

// 鬼がプレイヤーと同じく合計3回（初投＋振り直し2回）で最高の役を狙う処理
function rollOniThreeTimes() {
    // 1回目：すべて振る
    oniDice.forEach(d => d.value = Math.floor(Math.random() * 6) + 1);

    // 2回目・3回目：ペア以上の目をキープして振り直す
    for (let turn = 0; turn < 2; turn++) {
        const current = evaluateHand(oniDice);
        // すでにストレート・フルハウス・フォーカード・ファイブカードなら完成なのでキープ
        if (current.rank >= 4) break;

        // 各数字が何個あるか数える
        const counts = {};
        oniDice.forEach(d => counts[d.value] = (counts[d.value] || 0) + 1);

        // 2個以上揃っている目（ペア・スリーカード）は残し、1個だけの目を振り直す
        // （全部バラバラのときは、一番大きい数字1個だけ残して残りを振る）
        const hasPair = Object.values(counts).some(c => c >= 2);
        const maxSingle = Math.max(...oniDice.map(d => d.value));

        oniDice.forEach(d => {
            if (hasPair) {
                if (counts[d.value] < 2) {
                    d.value = Math.floor(Math.random() * 6) + 1;
                }
            } else {
                if (d.value !== maxSingle) {
                    d.value = Math.floor(Math.random() * 6) + 1;
                }
            }
        });
    }
}

// 勝負処理（仁王がサイコロを振る「間」を作ってから勝敗判定！）
function finishBattle() {
    if (gamePhase !== "player") return;
    gamePhase = "battle"; // 仁王が振っている最中の状態にする
    rollBtn.style.display = "none";
    battleBtn.style.display = "none";
    messageText.textContent = "いざ 勝負！ 仁王が サイコロを 振る……！";

    // まず裏で仁王の最終的な出目（3回振り直し後の最高の役）を決定しておく
    rollOniThreeTimes();
    const finalOniValues = oniDice.map(d => d.value);

    // 仁王のサイコロが「コロコロコロ…！」と転がる演出（1.2秒のタメ）
    let animCount = 0;
    const battleTimer = setInterval(() => {
        oniDice.forEach(d => {
            d.value = Math.floor(Math.random() * 6) + 1;
        });
        draw();
        animCount++;

        if (animCount >= 24) {
            clearInterval(battleTimer);

            // 最終的な仁王の出目をセットしてオープン！
            oniDice.forEach((d, i) => d.value = finalOniValues[i]);
            gamePhase = "result";

            const pHand = evaluateHand(playerDice);
            const oHand = evaluateHand(oniDice);
            const temple = TEMPLES[currentStageIndex] || TEMPLES[0];

            draw();

            // 役のランクが高い方、同じランクなら数字(score)が大きい方の勝ち！
            const isPlayerWin = (pHand.rank > oHand.rank) || (pHand.rank === oHand.rank && pHand.score > oHand.score);
            const isDraw = (pHand.rank === oHand.rank && pHand.score === oHand.score);

            if (isPlayerWin) {
                hasGoshuin = true;
                messageText.textContent = `勝利！『${pHand.name}』で仁王に認められた！`;

                // 札所番号（1〜88）で保存！（同名のお寺と混ざらないようにするため）
                if (!collectedGoshuin.includes(temple.id)) {
                    collectedGoshuin.push(temple.id);
                    saveGame();
                }

                // 勝敗の余韻を1.8秒じっくり見せてから御朱印モーダルを表示！
                setTimeout(() => {
                    if (typeof showGoshuinModal === "function") {
                        showGoshuinModal();
                    }
                }, 1800);

            } else if (isDraw) {
                if (typeof playSE === "function") playSE("pause");
                messageText.textContent = `引き分け！（お互いに${pHand.name}）もう一度勝負だ！`;
                nextBtn.style.display = "block";
                nextBtn.textContent = "▶ もう一度勝負する";
            } else {
                if (typeof playSE === "function") playSE("pause");
                messageText.textContent = `敗北…仁王の『${oHand.name}』に及ばず！再挑戦しよう！`;
                nextBtn.style.display = "block";
                nextBtn.textContent = "▶ 再挑戦する";
            }
        }
    }, 50);
}


// サイコロ描画
function drawDie(d, hidden = false) {
    ctx.save();
    const drawY = d.locked ? d.y - 12 : d.y;

    ctx.fillStyle = hidden ? "#334155" : (d.locked ? "#fef3c7" : "#ffffff");
    ctx.beginPath();
    ctx.roundRect(d.x, drawY, d.size, d.size, 6);
    ctx.fill();

    ctx.lineWidth = d.locked ? 3 : 2;
    ctx.strokeStyle = d.locked ? "#f59e0b" : "#000000";
    ctx.stroke();

    if (hidden) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 18px 'Press Start 2P', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("?", d.x + d.size / 2, drawY + d.size * 0.68);
        ctx.restore();
        return;
    }

    if (d.locked) {
        ctx.fillStyle = "#fde047";
        ctx.font = "bold 10px 'Press Start 2P', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("KEEP", d.x + d.size / 2, drawY - 5);
    }

    const drawDot = (dx, dy, isRed = false) => {
        ctx.fillStyle = isRed ? "#dc2626" : "#0f172a";
        ctx.beginPath();
        ctx.arc(d.x + dx * d.size, drawY + dy * d.size, isRed ? d.size * 0.15 : d.size * 0.09, 0, Math.PI * 2);
        ctx.fill();
    };

    const v = d.value;
    if (v === 1) drawDot(0.5, 0.5, true);
    if ([2, 3, 4, 5, 6].includes(v)) { drawDot(0.28, 0.28); drawDot(0.72, 0.72); }
    if ([4, 5, 6].includes(v)) { drawDot(0.72, 0.28); drawDot(0.28, 0.72); }
    if ([3, 5].includes(v)) { drawDot(0.5, 0.5); }
    if (v === 6) { drawDot(0.28, 0.5); drawDot(0.72, 0.5); }

    ctx.restore();
}

// 暗闇から睨みつける「極細・鋭利な眼光（目だけ）」を描く関数
function drawNiohPixelArt(centerX, topY, prefecture) {
    let glowColor = "#ef4444";  // 徳島：血のように燃える赤
    let irisColor = "#ffffff";  // 鋭く光る白銀の瞳孔

    if (prefecture === "高知") {
        glowColor = "#3b82f6";  // 高知：冷たく光る蒼
        irisColor = "#e0f2fe";
    } else if (prefecture === "愛媛") {
        glowColor = "#f59e0b";  // 愛媛：鋭い黄金
        irisColor = "#ffffff";
    } else if (prefecture === "香川") {
        glowColor = "#10b981";  // 香川：妖しく光る翡翠
        irisColor = "#d1fae5";
    }

    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 16;

    const p = 3; // 1ドットの大きさ
    // 38x9の極細・鋭利な吊り目ドットマップ（余計な眉を消し、鋭い眼光だけを強調）
    const sprite = [
        "G....................................G",
        "GG..................................GG",
        ".GGG..............................GGG.",
        "..GGGG..........................GGGG..",
        "...GGGGGG....................GGGGGG...",
        "....GGGGIIGG..............GGIIGGGG....",
        ".....GGGGIIIGG..........GGIIIGGGG.....",
        ".......GGGGGGGG........GGGGGGGG.......",
        ".........GGGGGG........GGGGGG........."
    ];

    const startX = centerX - (38 * p) / 2;
    const eyeTopY = topY + 18;

    for (let r = 0; r < sprite.length; r++) {
        for (let c = 0; c < sprite[r].length; c++) {
            const ch = sprite[r][c];
            if (ch === ".") continue;

            if (ch === "G") ctx.fillStyle = glowColor;
            else if (ch === "I") ctx.fillStyle = irisColor;

            ctx.fillRect(startX + c * p, eyeTopY + r * p, p, p);
        }
    }

    ctx.restore();
}


// 画面全体を描画
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const temple = TEMPLES[currentStageIndex] || TEMPLES[0];

    // --- 仁王エリア ---
    drawNiohPixelArt(canvas.width / 2, 14, temple.prefecture);

    ctx.fillStyle = "#fca5a5";
    ctx.font = "bold 14px 'Press Start 2P', 'DotGothic16', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`山門の番人：${temple.name}の仁王`, canvas.width / 2, 82);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "12px 'DotGothic16', sans-serif";
    let oniStatus = "仁王のサイコロ（勝負時にオープン）";
    if (gamePhase === "battle") oniStatus = "仁王が サイコロを 振っている……！";
    else if (gamePhase === "result") oniStatus = `仁王の役：${evaluateHand(oniDice).name}`;
    ctx.fillText(oniStatus, canvas.width / 2, 104);

    ctx.fillText(oniStatus, canvas.width / 2, 104);

    oniDice.forEach(d => drawDie(d, gamePhase === "player"));

    // 中央の仕切り線
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 195);
    ctx.lineTo(canvas.width - 20, 195);
    ctx.stroke();

    // --- プレイヤーエリア ---
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 16px 'Noto Sans JP', sans-serif";
    const playerHandName = rollCount === 0 ? "あなたのサイコロ" : `あなたの役：${evaluateHand(playerDice).name}`;
    ctx.fillText(playerHandName, canvas.width / 2, 240);

    playerDice.forEach(d => drawDie(d, false));
}

// 勝負処理（仁王がサイコロを振る「間」を作ってから勝敗判定！）
function finishBattle() {
    if (gamePhase !== "player") return;
    gamePhase = "battle"; // 仁王が振っている最中の状態にする
    rollBtn.style.display = "none";
    battleBtn.style.display = "none";
    messageText.textContent = "いざ 勝負！ 仁王が サイコロを 振る……！";

    // まず裏で仁王の最終的な出目（3回振り直し後の最高の役）を決定しておく
    rollOniThreeTimes();
    const finalOniValues = oniDice.map(d => d.value);

    // 仁王のサイコロが「コロコロコロ…！」と転がる演出（約0.7秒のタメ）
    let animCount = 0;
    const battleTimer = setInterval(() => {
        oniDice.forEach(d => {
            d.value = Math.floor(Math.random() * 6) + 1;
        });
        draw();
        animCount++;

        if (animCount >= 24) { // 50ms × 14回 ＝ 0.7秒のタメ
            clearInterval(battleTimer);

            // 最終的な仁王の出目をセットしてオープン！
            oniDice.forEach((d, i) => d.value = finalOniValues[i]);
            gamePhase = "result";

            const pHand = evaluateHand(playerDice);
            const oHand = evaluateHand(oniDice);
            const temple = TEMPLES[currentStageIndex] || TEMPLES[0];

            draw();

            // 勝敗判定
            const isPlayerWin = (pHand.rank > oHand.rank) || (pHand.rank === oHand.rank && pHand.score > oHand.score);
            const isDraw = (pHand.rank === oHand.rank && pHand.score === oHand.score);

            if (isPlayerWin) {
                hasGoshuin = true;
                messageText.textContent = `勝利！『${pHand.name}』で仁王に認められた！`;

                if (!collectedGoshuin.includes(temple.id)) {
                    collectedGoshuin.push(temple.id);
                    saveGame();
                }

                // 勝敗の余韻を1.0秒見せてから御朱印モーダルを表示！
                setTimeout(() => {
                    if (typeof showGoshuinModal === "function") {
                        showGoshuinModal();
                    }
                }, 1800);

            } else if (isDraw) {
                if (typeof playSE === "function") playSE("pause");
                messageText.textContent = `引き分け！（お互いに${pHand.name}）もう一度勝負だ！`;
                nextBtn.style.display = "block";
                nextBtn.textContent = "▶ もう一度勝負する";
            } else {
                if (typeof playSE === "function") playSE("pause");
                messageText.textContent = `敗北…仁王の『${oHand.name}』に及ばず！再挑戦しよう！`;
                nextBtn.style.display = "block";
                nextBtn.textContent = "▶ 再挑戦する";
            }
        }
    }, 50);
}


// サイコロを振るボタン
rollBtn.addEventListener("click", () => {
    if (rollCount >= 3 || isRolling) return;
    isRolling = true;
    rollBtn.disabled = true;
    battleBtn.style.display = "none";
    messageText.textContent = "コロコロコロ……";

    let animCount = 0;
    const timer = setInterval(() => {
        playerDice.forEach(d => {
            if (!d.locked) d.value = Math.floor(Math.random() * 6) + 1;
        });
        draw();
        animCount++;

        if (animCount >= 10) {
            clearInterval(timer);
            isRolling = false;
            rollCount++;

            if (rollCount < 3) {
                rollBtn.disabled = false;
                rollBtn.textContent = `▶ もう一度振る (残り${3 - rollCount}回)`;
                battleBtn.style.display = "block";
                messageText.textContent = "残すサイコロをタップしてKEEP！";
                draw();
            } else {
                finishBattle();
            }
        }
    }, 40);
});

// 途中で勝負するボタン
battleBtn.addEventListener("click", () => {
    if (isRolling || rollCount === 0) return;
    finishBattle();
});

// サイコロタップでKEEP
canvas.addEventListener("click", (e) => {
    if (gamePhase !== "player" || rollCount === 0 || rollCount >= 3 || isRolling) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    playerDice.forEach(d => {
        const drawY = d.locked ? d.y - 12 : d.y;
        if (clickX >= d.x && clickX <= d.x + d.size && clickY >= drawY && clickY <= drawY + d.size) {
            d.locked = !d.locked;
            draw();
        }
    });
});

// 引き分け・敗北時の再挑戦ボタン
nextBtn.addEventListener("click", () => {
    initNextStage();
});

// タイトルに戻る
titleBackBtn.addEventListener("click", () => {
    if (typeof playSE === "function") playSE("pause");
    setTimeout(() => {
        window.location.href = "title.html";
    }, 200);
});

// 起動時にセーブデータをロードしてステージ開始
loadGame();
initNextStage();

// 役の強さ一覧モーダルの開閉
const helpBtn = document.getElementById("helpBtn");
const helpModal = document.getElementById("helpModal");
const closeHelpBtn = document.getElementById("closeHelpBtn");

if (helpBtn && helpModal && closeHelpBtn) {
    helpBtn.addEventListener("click", () => {
        if (typeof playSE === "function") playSE("pause");
        helpModal.style.display = "flex";
    });
    closeHelpBtn.addEventListener("click", () => {
        if (typeof playSE === "function") playSE("pause");
        helpModal.style.display = "none";
    });
}
