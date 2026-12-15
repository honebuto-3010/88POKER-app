//==========================================
// BGM
//==========================================
const bgm = {
    stage: new Audio("sounds/stage.mp3"),
    title: new Audio("sounds/title.mp3"),
    goshuin: new Audio("sounds/goshuin.mp3")
};

bgm.stage.loop = true;
bgm.title.loop = true;
bgm.goshuin.loop = true;

//==========================================
// SE
//==========================================
const se = {
    clear: new Audio("sounds/clear.mp3"),
    pause: new Audio("sounds/pause.mp3"),
    reset: new Audio("sounds/reset.mp3")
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
