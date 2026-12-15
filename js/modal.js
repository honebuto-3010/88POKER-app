/**
 * 数値を漢数字に変換する補助関数
 */
function convertToKanji(num) {
    const kanjiNums = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

    if (num <= 10) return kanjiNums[num];

    if (num < 20) {
        return `十${kanjiNums[num % 10] === '〇' ? '' : kanjiNums[num % 10]}`;
    }

    const tens = Math.floor(num / 10);
    const ones = num % 10;

    return `${kanjiNums[tens]}十${ones === 0 ? '' : kanjiNums[ones]}`;
}

/**
 * 御朱印モーダル表示
 */

function showGoshuinModal() {

    stopBGM();

    playSE("clear");


    if (currentStageIndex >= TEMPLES.length) {
        console.warn("Indexが範囲外だったため、0にリセットしました");
        currentStageIndex = 0;
    }

    const currentTemple = TEMPLES[currentStageIndex];

    if (!currentTemple) {
        console.error("【致命的エラー】霊場データが取得できません。Index:", currentStageIndex);
        alert("巡礼データの読み込みに失敗しました。");
        return;
    }

    const modal = document.getElementById("goshuinModal");
    const templeNameEl = document.getElementById("modalTempleName");
    const stageNumEl = document.getElementById("modalStageNum");

    if (templeNameEl && stageNumEl && modal) {

        templeNameEl.textContent = currentTemple.name;

        const kanjiNum =
            typeof convertToKanji === "function"
                ? convertToKanji(currentTemple.id)
                : currentTemple.id;

        stageNumEl.textContent =
            `第 ${kanjiNum} 番札所 (${currentTemple.prefecture})`;

        modal.classList.add("active");
        modal.style.display = "flex";
    }
}

/**
 * モーダルを閉じて次の札所（または県別クリア画面）へ進む
 */
function closeGoshuinModal() {

    if (typeof playSE === "function") playSE("pause"); // ← 追加：次の札所へ進むボタン音

    const modal = document.getElementById("goshuinModal");

    if (modal) {
        modal.classList.remove("active");
        modal.style.display = "none";
    }

    // 今クリアした札所の番号（1〜88）を取得
    const clearedTempleId = TEMPLES[currentStageIndex].id;

    // 次の札所へ進めてセーブ！
    currentStageIndex++;
    saveGame();

    // 各県の最後の札所をクリアした場合は、対応する制覇画面へ移動！
    if (clearedTempleId === 23) {
        window.location.href = "clear/Tokushima.html";
        return;
    }
    if (clearedTempleId === 39) {
        window.location.href = "clear/Kochi.html";
        return;
    }
    if (clearedTempleId === 65) {
        window.location.href = "clear/Ehime.html";
        return;
    }
    if (clearedTempleId === 88) {
        // 88番（結願）クリア時はIndexを0に戻してセーブしてから香川制覇＆エンディングへ！
        currentStageIndex = 0;
        saveGame();
        window.location.href = "clear/Kagawa.html";
        return;
    }

       // 県内の通常進行ならBGMを再開して次の札所を初期化
    if (typeof playBGM === "function") {
        playBGM("title"); // ← 追加：止めていたBGM（title.mp3）を再開
    }
    if (typeof initNextStage === "function") {
        initNextStage();
    }
}


/*
 * モーダル関連イベント
 */
document.addEventListener("DOMContentLoaded", () => {

    const closeBtn = document.getElementById("modalCloseBtn");
    if (closeBtn) {
        closeBtn.addEventListener("click", closeGoshuinModal);
    }

    const bookBtn = document.getElementById("modalBookBtn");
    if (bookBtn) {
        bookBtn.addEventListener("click", () => {
            if (typeof playSE === "function") playSE("pause");
            currentStageIndex++;
            if (currentStageIndex >= TEMPLES.length) {
                currentStageIndex = 0;
            }
            saveGame();
            setTimeout(() => {
                window.location.href = "goshuin.html";
            }, 800);
        });
    }

});

