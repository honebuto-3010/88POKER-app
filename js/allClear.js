const messageElement =
    document.getElementById("message");

const nextBtn =
    document.getElementById("nextBtn");

const text =
    messageElement.dataset.text
        .replaceAll("|", "\n");

const nextPage =
    document.body.dataset.next;

let index = 0;

nextBtn.style.display = "none";

function typeWriter() {

    if(index < text.length){

        const char = text[index];

        if(char === "\n"){

            messageElement.innerHTML += "<br>";

        }else{

            messageElement.innerHTML += char;

        }

        index++;

        setTimeout(typeWriter,80);

    }else{

        nextBtn.style.display =
            "inline-block";

        nextBtn.classList.add("blink");

    }

}

typeWriter();

nextBtn.addEventListener("click",() => {

    if(nextPage){

        window.location.href =
            nextPage;

    }

});

document.addEventListener("keydown",(e)=>{

    if(
        e.key === "Enter" &&
        nextBtn.style.display !== "none"
    ){

        nextBtn.click();

    }

});