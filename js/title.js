document
    .getElementById("startBtn")
    .addEventListener("click", () => {

        playSE("pause");

        setTimeout(() => {

        stopBGM();

        localStorage.removeItem(
            "henroShooterSave"
        );

        window.location.href = 
            "index.html?newgame=true";

        }, 500);        

    });

document
    .getElementById("continueBtn")
    .addEventListener("click", () => {

        playSE("pause");

        setTimeout(() => {

        stopBGM();

        window.location.href =
            "index.html?continue=true";

        }, 500);        

    });

const continueBtn = document.getElementById("continueBtn");
const continueInfo = document.getElementById("continueInfo");
const savedRaw = localStorage.getItem("henroShooterSave");

if (!savedRaw) {
    continueBtn.disabled = true;
} else {
    const saveData = JSON.parse(savedRaw);
    const nextNum = (saveData.currentStageIndex || 0) + 1;
    if (continueInfo) {
        continueInfo.textContent = `(第${nextNum}番〜)`;
    } else {
        continueBtn.textContent = `▶ CONTINUE (第${nextNum}番〜)`;
    }
}


document.addEventListener("DOMContentLoaded", () => {
});

let titleBGMStarted = false;

function startTitleBGM() {

    if (titleBGMStarted) return;

    titleBGMStarted = true;

    playBGM("title");
}

/*
document.addEventListener("click", startTitleBGM, { once: true });
document.addEventListener("touchstart", startTitleBGM, { once: true });*/
document.addEventListener("pointerdown", startTitleBGM,{once: true});

document.addEventListener("visibilitychange", () => {

    if (document.hidden) {
        stopBGM();
    }
});

window.addEventListener("pagehide" , () => {

    stopBGM();
});

//納経帳の選択
const goshuinBtn =
   document.getElementById("goshuinBtn");

if (goshuinBtn) {

    goshuinBtn.addEventListener("click" , () => {

        playSE("pause");

        setTimeout(() => {

        window.location.href = "goshuin.html";

        },300);
        
    });
} 

