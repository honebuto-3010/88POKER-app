//==========================================
// BGM
//==========================================
// clearフォルダの中なら "../sounds/"、それ以外なら "sounds/" を自動で選ぶ
const SOUND_DIR = window.location.pathname.includes("/clear/") ? "../sounds/" : "sounds/";

const bgm = {
    title: new Audio("sounds/title.mp3"),
    goshuin: new Audio("sounds/goshuin.mp3"),
    areaclear: new Audio("sounds/areaclear.mp3"),
    staffroll: new Audio("sounds/staffroll.mp3")
};

bgm.title.loop = true;
bgm.goshuin.loop = true;
bgm.areaclear.loop = true;
bgm.staffroll.loop = true;
//==========================================
// SE
//==========================================
const se = {
    clear: new Audio("sounds/clear.mp3"),
    pause: new Audio("sounds/pause.mp3"),
    reset: new Audio("sounds/reset.mp3"),
    win: new Audio("sounds/win.mp3"),
    lose: new Audio("sounds/lose.mp3")
};

//==========================================
// BGM再生
//==========================================
function playBGM(name) {

    stopBGM();

    if (!bgm[name]) {
        return;
    }

    bgm[name].currentTime = 0;
    bgm[name].play()
        .then(() => {
        })
        .catch(error => {
        });
}

//==========================================
// BGM停止
//==========================================
function stopBGM() {

    Object.values(bgm).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

function stopAllBGM() {
    Object.values(bgm).forEach(audio => {
        audio.pause();
        audio.currentTime = 0;
    });
}

//==========================================
// SE再生
//==========================================
function playSE(name) {

    if (!se[name]) return;

    se[name].currentTime = 0;
    se[name].play().catch(() => {});
}
