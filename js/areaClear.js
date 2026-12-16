// =====================
// エリア制覇・エンディング・スタッフロール演出
// =====================

const messageElement = document.getElementById("message");
const nextBtn = document.getElementById("nextBtn");

// HTMLから取得
const text = messageElement.dataset.text.replaceAll("|", "\n");
const nextPage = document.body.dataset.next;
const isStaffRoll = window.location.pathname.includes("staffroll.html");

let index = 0;

// 初期状態で非表示
nextBtn.style.display = "none";

// =====================
// ドラクエ風 文字送り音（8bit電子音）
// =====================
let textAudioCtx = null;

function playTextBeep() {
    try {
        if (!textAudioCtx) {
            textAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (textAudioCtx.state === "suspended") {
            textAudioCtx.resume();
        }

        const osc = textAudioCtx.createOscillator();
        const gain = textAudioCtx.createGain();

        osc.type = "square";
        osc.frequency.setValueAtTime(520, textAudioCtx.currentTime);

        gain.gain.setValueAtTime(0.05, textAudioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, textAudioCtx.currentTime + 0.03);

        osc.connect(gain);
        gain.connect(textAudioCtx.destination);

        osc.start();
        osc.stop(textAudioCtx.currentTime + 0.03);
    } catch (e) {
        // ユーザー操作前の自動再生ブロックは無視
    }
}

// =====================
// 文字送り
// =====================
function typeWriter() {
    if (index < text.length) {
        const char = text[index];

        if (char === "\n") {
            messageElement.innerHTML += "<br>";
        } else {
            messageElement.innerHTML += char;

            // スタッフロール以外の画面（4県クリア・結願）のときだけ文字送り音を鳴らす
            if (!isStaffRoll && char !== " " && char !== "　" && index % 2 === 0) {
                playTextBeep();
            }
        }

        index++;
        // スタッフロールは少しゆったり(75ms)、それ以外は軽快に(50ms)表示
        const speed = isStaffRoll ? 75 : 50;
        setTimeout(typeWriter, speed);
    } else {
        // 全文表示後にボタン表示
        nextBtn.style.display = "inline-block";
        nextBtn.classList.add("blink");
    }
}

// 開始
typeWriter();

// =====================
// 次へ進む
// =====================
nextBtn.addEventListener("click", () => {
    if (typeof stopBGM === "function") stopBGM();
    if (typeof playSE === "function") playSE("pause");

    if (nextPage) {
        setTimeout(() => {
            window.location.href = nextPage;
        }, 800);
    }
});

// =====================
// Enterキー対応
// =====================
document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && nextBtn.style.display !== "none") {
        nextBtn.click();
    }
});

// =====================
// 画面ごとのBGM再生（4県クリア・結願・スタッフロール）
// =====================
const isStaffRollPage = window.location.pathname.includes("staffroll.html");
let clearBGMStarted = false;

function startClearBGM() {
    if (clearBGMStarted) return;
    clearBGMStarted = true;

    if (typeof playBGM === "function") {
        if (isStaffRollPage) {
            playBGM("staffroll"); // スタッフロールの曲
        } else {
            playBGM("areaclear"); // 4県クリア・結願の曲
        }
    }
}

document.addEventListener("pointerdown", startClearBGM, { once: true });

document.addEventListener("visibilitychange", () => {
    if (document.hidden && typeof stopBGM === "function") {
        stopBGM();
        clearBGMStarted = false;
    }
});

window.addEventListener("pagehide", () => {
    if (typeof stopBGM === "function") stopBGM();
});

