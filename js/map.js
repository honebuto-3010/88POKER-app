// 四国の地形マップ（34列 × 24行）
// "0" = 海, "1" = 陸地（四国の形）
const SHIKOKU_TERRAIN = [
    "0000000000000000000000000000000000",
    "0000000000000000000011111111100000",
    "0000000000000000001111111111111000",
    "0000000000000000111111111111111100",
    "0000000000111111111111111111111110",
    "0000000011111111111111111111111110",
    "0000001111111111111111111111111100",
    "0000111111111111111111111111111110",
    "0011111111111111111111111111111110",
    "0111111111111111111111111111111110",
    "0111111111111111111111111111111100",
    "0011111111111111111111111111111000",
    "0001111111111111111111111111111000",
    "0001111111111111111111111111110000",
    "0000111111111111111111111111110000",
    "0000111111111111111111111111100000",
    "0000111111111110000000011111100000",
    "0000111111111000000000001111100000",
    "0000011111110000000000000111100000",
    "0000011111100000000000000011100000",
    "0000001111000000000000000001000000",
    "0000000110000000000000000000000000",
    "0000000000000000000000000000000000",
    "0000000000000000000000000000000000"
];

// 1番〜88番の完全重複なし・全直交（縦横のみ）ルート座標 [x, y]
const TEMPLE_COORDS = [
    // --- 徳島県（1〜23） ---
    [29,4],[31,4],[31,6],[29,6],[27,6],[27,8],[29,8],[31,8],[31,10],[29,10],
    [27,10],[25,10],[25,12],[27,12],[29,12],[29,14],[27,14],[25,14],[23,14],[23,16],
    [25,16],[27,16],[27,18],
    // --- 高知県（24〜39） ---
    [25,18],[25,20],[23,20],[23,18],[21,18],[21,16],[19,16],[17,16],[15,16],[15,18],
    [13,18],[13,20],[11,20],[11,18],[9,18],[9,20],
    // --- 愛媛県（40〜65） ---
    [7,20],[7,18],[7,16],[5,16],[5,14],[3,14],[3,12],[3,10],[5,10],[5,12],
    [7,12],[7,10],[9,10],[9,12],[11,12],[11,10],[9,8],[7,8],[7,6],[9,6],
    [11,6],[11,8],[13,8],[13,6],[15,6],[15,8],
    // --- 香川県（66〜88） ---
    [17,8],[17,6],[17,4],[17,2],[19,2],[19,4],[21,4],[21,2],[23,2],[23,4],
    [25,4],[25,2],[27,2],[29,2],[31,2],[31,0],[29,0],[27,0],[25,0],[23,0],
    [21,0],[21,6],[23,6]
];

const MAP_ROWS = SHIKOKU_TERRAIN.length;
const MAP_COLS = SHIKOKU_TERRAIN[0].length;

function renderShikokuMap(currentTempleNum = 1, templeTitle = "") {
    const gridEl = document.getElementById("shikokuGrid");
    const infoEl = document.getElementById("mapCurrentInfo");
    const viewport = document.getElementById("mapViewport");

    if (!gridEl) return;

    gridEl.style.gridTemplateColumns = `repeat(${MAP_COLS}, 22px)`;
    gridEl.innerHTML = "";
    if (infoEl) {
        infoEl.textContent = templeTitle || `第 ${currentTempleNum} 番札所`;
    }

    const cellData = Array.from({ length: MAP_ROWS }, (_, r) =>
        Array.from({ length: MAP_COLS }, (_, c) => ({
            isLand: SHIKOKU_TERRAIN[r][c] === "1",
            templeNum: null,
            roadType: null,
            roadCleared: false
        }))
    );

    TEMPLE_COORDS.forEach((coord, idx) => {
        const num = idx + 1;
        const [x, y] = coord;
        if (cellData[y] && cellData[y][x]) {
            cellData[y][x].templeNum = num;
            cellData[y][x].isLand = true;
        }

        if (idx < TEMPLE_COORDS.length - 1) {
            const [nx, ny] = TEMPLE_COORDS[idx + 1];
            const mx = Math.round((x + nx) / 2);
            const my = Math.round((y + ny) / 2);
            if (cellData[my] && cellData[my][mx] && !cellData[my][mx].templeNum) {
                cellData[my][mx].isLand = true;
                if (y === ny) cellData[my][mx].roadType = "road-h";
                else if (x === nx) cellData[my][mx].roadType = "road-v";
                else cellData[my][mx].roadType = "road-c";

                if (num < currentTempleNum) {
                    cellData[my][mx].roadCleared = true;
                }
            }
        }
    });

    let currentCellEl = null;

    for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
            const data = cellData[r][c];
            const div = document.createElement("div");
            div.className = "cell " + (data.isLand ? "land" : "sea");

            if (data.templeNum) {
                div.classList.add("temple");
                div.textContent = data.templeNum;
                if (data.templeNum < currentTempleNum) {
                    div.classList.add("cleared");
                } else if (data.templeNum === currentTempleNum) {
                    div.classList.add("current");
                    currentCellEl = div;
                }
            } else if (data.roadType) {
                div.classList.add("road", data.roadType);
                if (data.roadCleared) {
                    div.classList.add("cleared");
                }
            }

            gridEl.appendChild(div);
        }
    }

    if (currentCellEl && viewport) {
        setTimeout(() => {
            const scrollLeft = currentCellEl.offsetLeft - viewport.clientWidth / 2 + 11;
            const scrollTop = currentCellEl.offsetTop - viewport.clientHeight / 2 + 11;
            viewport.scrollTo({ left: scrollLeft, top: scrollTop, behavior: "smooth" });
        }, 50);
    }
}

// ゲーム画面の「地図」ボタン＆モーダル制御
document.addEventListener("DOMContentLoaded", () => {
    const mapBtn = document.getElementById("mapBtn");
    const mapModal = document.getElementById("mapModal");
    const closeMapBtn = document.getElementById("closeMapBtn");

    // 地図を閉じる共通処理（SE付き）
    function closeMapModal() {
        if (typeof playSE === "function") {
            playSE("pause"); // ドラクエ風ポーズ音を鳴らす
        }
        mapModal.style.display = "none";
    }

    if (mapBtn && mapModal) {
        mapBtn.addEventListener("click", () => {
            if (typeof playSE === "function") {
                playSE("pause"); // ドラクエ風ポーズ音を鳴らす
            }

            // 画面ヘッダーから現在の札所番号とお寺名を自動取得
            const numText = document.getElementById("templeNumber")?.textContent || "1";
            const nameText = document.getElementById("templeName")?.textContent || "";
            const match = numText.match(/\d+/);
            const currentNum = match ? parseInt(match[0], 10) : 1;

            mapModal.style.display = "flex";
            renderShikokuMap(currentNum, `${numText} ${nameText}`.trim());
        });
    }

    if (closeMapBtn && mapModal) {
        closeMapBtn.addEventListener("click", closeMapModal);
    }

    // モーダルの外側（暗い背景）をタップしても閉じられるようにする
    if (mapModal) {
        mapModal.addEventListener("click", (e) => {
            if (e.target === mapModal) {
                closeMapModal();
            }
        });
    }
});
