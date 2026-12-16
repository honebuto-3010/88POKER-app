const CACHE_NAME = "shikoku-henro-dice-v5";

// キャッシュする全ファイル一覧（現在の最新構成に完全一致）
const ASSETS_TO_CACHE = [
    "./",
    "./title.html",
    "./index.html",
    "./goshuin.html",
    "./manifest.json",

    // クリア・エンディング画面
    "./clear/Tokushima.html",
    "./clear/Kochi.html",
    "./clear/Ehime.html",
    "./clear/Kagawa.html",
    "./clear/Ending.html",
    "./clear/staffroll.html",

    // CSSファイル
    "./css/title.css",
    "./css/game.css",
    "./css/goshuin.css",
    "./css/areaClear.css",
    "./css/allClear.css",
    "./css/staffroll.css",

    // JSファイル
    "./js/title.js",
    "./js/game.js",
    "./js/temples.js",
    "./js/save.js",
    "./js/modal.js",
    "./js/goshuin.js",
    "./js/areaClear.js",
    "./js/allClear.js",
    "./js/sounds.js",

    // アイコン画像
    "./images/favicon.png",
    "./images/180-icon.png",
    "./images/192-icon.png",
    "./images/512-icon.png",

    // 音声ファイル
    "./sounds/title.mp3",
    "./sounds/goshuin.mp3",
    "./sounds/areaclear.mp3",
    "./sounds/staffroll.mp3",
    "./sounds/clear.mp3",
    "./sounds/pause.mp3",
    "./sounds/reset.mp3",
    "./sounds/win.mp3",
    "./sounds/lose.mp3"

];

// インストール時に全ファイルをキャッシュ
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS_TO_CACHE);
        })
    );
    self.skipWaiting();
});

// 古いバージョンのキャッシュを自動削除
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// ネットワーク優先（status 200 の完全なレスポンスのみキャッシュ保存）
self.addEventListener("fetch", (event) => {
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                // 206（音声の分割読み込み）などを除外し、200のときだけキャッシュ保存
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                return caches.match(event.request);
            })
    );
});

