// =====================
// エリア制覇演出
// =====================

const messageElement =
    document.getElementById("message");

const nextBtn =
    document.getElementById("nextBtn");

// HTMLから取得
const text =
    messageElement.dataset.text
        .replaceAll("|", "\n");

const nextPage =
    document.body.dataset.next;

let index = 0;

// 初期状態で非表示
nextBtn.style.display = "none";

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

            // 後で文字送りSEを入れるならここ
            // playSE("cursor");

        }

        index++;

        setTimeout(typeWriter, 50);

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

    // playSE("pause");

    if (nextPage) {

        window.location.href = nextPage;

    }

});

// =====================
// Enterキー対応
// =====================

document.addEventListener("keydown", (e) => {

    if (
        e.key === "Enter" &&
        nextBtn.style.display !== "none"
    ) {

        nextBtn.click();

    }

});