"use strict"

const griglia1 = document.getElementById("GrigliaAvversaria");
const griglia2 = document.getElementById("GrigliaAmica");
let dimensioneGriglia = 8;
let matriceOccupazione = [];
let matriceOccupazioneAmica = [];

let naviAmiche = [1, 2, 3, 4, 5];
let naviNemiche = [1, 2, 3, 4, 5];
let naviUtente = [];
let naviNemicheGioco = [];
let naveSelezionata = null;
let celleGrigliaAmica = [];
let celleGrigliaAvversaria = [];
let partitaInCorso = false;
let turno = "utente";
let timerPartita = null;
let tempoPartita = 0;
let tentativiEffettuati = 0;
let partitaTerminata = false;

window.onload = () => {
    inizializzaGioco();
    document.getElementById("btnRuota").addEventListener("click", ruotaNaveSelezionata);
    document.getElementById("btnRuota").classList.add("d-none");
};

function inizializzaGioco() {
    fermaTimer();
    tempoPartita = 0;
    tentativiEffettuati = 0;
    partitaTerminata = false;
    aggiornaTimer();
    aggiornaStatistiche();
    partitaInCorso = false;
    turno = "utente";
    naveSelezionata = null;
    naviUtente = [];
    naviNemicheGioco = [];
    celleGrigliaAmica = [];
    celleGrigliaAvversaria = [];
    matriceOccupazione = Array.from({ length: dimensioneGriglia }, () => Array(dimensioneGriglia).fill(false));
    matriceOccupazioneAmica = Array.from({ length: dimensioneGriglia }, () => Array(dimensioneGriglia).fill(false));

    griglia1.querySelectorAll(".grid").forEach((griglia) => griglia.remove());
    griglia2.querySelectorAll(".grid").forEach((griglia) => griglia.remove());
    document.getElementById("NaviNemiche").innerHTML = "";
    document.getElementById("NaviAmiche").innerHTML = "";
    document.getElementById("messaggioAffondamento").classList.add("d-none");
    document.getElementById("btnStart").disabled = false;
    document.getElementById("btnStart").textContent = "Finito";
    document.getElementById("btnStart").classList.remove("btn-primary");
    document.getElementById("btnStart").classList.add("btn-success");
    document.getElementById("btnRuota").classList.add("d-none");
    document.getElementById("istruzioni").innerHTML = "Posiziona tutte le navi e poi premi Finito";

    document.documentElement.style.setProperty("--dimensione-cella", `${Math.min(50, Math.floor(420 / dimensioneGriglia))}px`);

    generaGriglia(griglia1);
    generaGriglia(griglia2);
    celleGrigliaAmica = Array.from(griglia2.querySelectorAll(".cella"));
    celleGrigliaAvversaria = Array.from(griglia1.querySelectorAll(".cella"));
    caricaNavi();
}

function generaGriglia(Griglia) {
    const griglia = document.createElement("div");
    griglia.classList.add("grid");
    griglia.id = "griglia";
    Griglia.appendChild(griglia);

    for (let i = 0; i < dimensioneGriglia; i++) {
        const riga = document.createElement("div");
        riga.classList.add("row");
        riga.id = "riga";
        griglia.append(riga);

        for (let j = 0; j < dimensioneGriglia; j++) {
            const colonna = document.createElement("div");
            colonna.classList.add("col");
            colonna.classList.add("cella");
            colonna.id = "colonna";
            colonna.dataset.row = i;
            colonna.dataset.col = j;
            colonna.dataset.griglia = Griglia.id === "GrigliaAmica" ? "amica" : "avversaria";
            colonna.addEventListener("click", gestisciClickCella);
            riga.append(colonna);
        }
    }
}

function caricaNavi() {
    for (let i = 0; i < naviNemiche.length; i++) {
        const nave = document.createElement("div");
        nave.classList.add("naveNemica");
        nave.id = "nn" + i;
        nave.dataset.id = "nn" + i;
        nave.style.width = 20 * (i + 1) + "px";
        document.getElementById("NaviNemiche").appendChild(nave);
    }

    const contenitore = document.getElementById("NaviAmiche");
    for (let i = 0; i < naviAmiche.length; i++) {
        const nave = document.createElement("div");
        nave.classList.add("naveAmica");
        nave.dataset.id = "na" + i;
        nave.dataset.lunghezza = naviAmiche[i];
        nave.style.width = 20 * (i + 1) + "px";
        nave.addEventListener("click", selezionaNave);
        contenitore.appendChild(nave);

        naviUtente.push({
            id: nave.dataset.id,
            lunghezza: naviAmiche[i],
            elemento: nave,
            posizionato: false,
            celle: [],
            orientazione: "orizzontale"
        });
    }
}

function applicaOrientazione(nave, dimensioneCella = 20) {
    if (!nave || !nave.elemento) {
        return;
    }

    if (nave.orientazione === "verticale") {
        nave.elemento.style.width = dimensioneCella + "px";
        nave.elemento.style.height = (dimensioneCella * nave.lunghezza) + "px";
    } else {
        nave.elemento.style.width = (dimensioneCella * nave.lunghezza) + "px";
        nave.elemento.style.height = dimensioneCella + "px";
    }

    nave.elemento.style.transform = "rotate(0deg)";
}

function selezionaNave(event) {
    if (partitaInCorso) {
        return;
    }

    event.stopPropagation();

    if (naveSelezionata && naveSelezionata.id !== event.currentTarget.dataset.id) {
        naveSelezionata.elemento.classList.remove("nave-selezionata");
    }

    naveSelezionata = naviUtente.find((nave) => nave.id === event.currentTarget.dataset.id);

    if (!naveSelezionata) {
        return;
    }

    naveSelezionata.elemento.classList.add("nave-selezionata");
    document.getElementById("btnRuota").classList.remove("d-none");
}

function gestisciClickCella(event) {
    const cella = event.currentTarget;

    if (partitaInCorso) {
        if (cella.dataset.griglia !== "avversaria" || turno !== "utente" || cella.dataset.stato) {
            return;
        }

        eseguiAttaccoUtente(cella);
        return;
    }

    if (cella.dataset.griglia !== "amica") {
        return;
    }

    const shipId = cella.dataset.shipId;
    if (shipId) {
        const naveOccupante = naviUtente.find((nave) => nave.id === shipId);
        if (naveOccupante) {
            if (naveSelezionata && naveSelezionata.id !== naveOccupante.id) {
                naveSelezionata.elemento.classList.remove("nave-selezionata");
            }
            naveSelezionata = naveOccupante;
            naveSelezionata.elemento.classList.add("nave-selezionata");
            document.getElementById("btnRuota").classList.remove("d-none");
            return;
        }
    }

    if (!naveSelezionata) {
        return;
    }

    const riga = Number(cella.dataset.row);
    const colonna = Number(cella.dataset.col);
    const posizioni = calcolaPosizioniValide(naveSelezionata, riga, colonna);

    if (!posizioni) {
        return;
    }

    posizionaNave(naveSelezionata, posizioni);
    naveSelezionata.elemento.classList.remove("nave-selezionata");
    naveSelezionata = null;
    document.getElementById("btnRuota").classList.add("d-none");
}

function calcolaPosizioniValide(nave, riga, colonna) {
    const posizioni = [];
    const celleCorrenti = nave.posizionato ? nave.celle : [];

    for (let offset = 0; offset < nave.lunghezza; offset++) {
        const nuovaRiga = nave.orientazione === "verticale" ? riga + offset : riga;
        const nuovaColonna = nave.orientazione === "orizzontale" ? colonna + offset : colonna;

        if (nuovaRiga < 0 || nuovaRiga >= dimensioneGriglia || nuovaColonna < 0 || nuovaColonna >= dimensioneGriglia) {
            return null;
        }

        const cella = celleGrigliaAmica.find((elemento) => Number(elemento.dataset.row) === nuovaRiga && Number(elemento.dataset.col) === nuovaColonna);
        if (!cella) {
            return null;
        }

        const eGiaOccupataDallaNave = celleCorrenti.some((elemento) => Number(elemento.dataset.row) === nuovaRiga && Number(elemento.dataset.col) === nuovaColonna);
        if (!eGiaOccupataDallaNave && matriceOccupazioneAmica[nuovaRiga][nuovaColonna]) {
            return null;
        }

        posizioni.push(cella);
    }

    return posizioni;
}

function posizionaNave(nave, posizioni) {
    if (nave.posizionato) {
        rimuoviPosizione(nave);
    }

    posizioni.forEach((cella) => {
        const riga = Number(cella.dataset.row);
        const colonna = Number(cella.dataset.col);
        cella.classList.add("nave-posizionata");
        cella.setAttribute("data-ship-id", nave.id);
        matriceOccupazioneAmica[riga][colonna] = true;
    });

    const contenitoreGriglia = griglia2.querySelector(".grid");
    contenitoreGriglia.style.position = "relative";

    if (nave.elemento.parentElement) {
        nave.elemento.parentElement.removeChild(nave.elemento);
    }
    contenitoreGriglia.appendChild(nave.elemento);

    const primaCella = posizioni[0];
    const rectGrid = contenitoreGriglia.getBoundingClientRect();
    const rectCella = primaCella.getBoundingClientRect();

    const top = rectCella.top - rectGrid.top;
    const left = rectCella.left - rectGrid.left;
    const dimCella = rectCella.width;

    nave.elemento.classList.add("nave-posizionata");
    nave.elemento.style.margin = "0";
    nave.elemento.style.position = "absolute";
    nave.elemento.style.left = left + "px";
    nave.elemento.style.top = top + "px";
    nave.elemento.style.pointerEvents = "none";
    nave.elemento.style.zIndex = "10";

    applicaOrientazione(nave, dimCella);

    nave.celle = posizioni;
    nave.posizionato = true;
}

function rimuoviPosizione(nave) {
    if (!nave.posizionato) {
        return;
    }

    nave.celle.forEach((cella) => {
        const riga = Number(cella.dataset.row);
        const colonna = Number(cella.dataset.col);
        cella.classList.remove("nave-posizionata");
        cella.removeAttribute("data-ship-id");
        matriceOccupazioneAmica[riga][colonna] = false;
    });

    if (nave.elemento.parentElement) {
        nave.elemento.parentElement.removeChild(nave.elemento);
    }

    document.getElementById("NaviAmiche").appendChild(nave.elemento);
    nave.elemento.classList.remove("nave-posizionata");
    nave.elemento.style.margin = "10px 0";
    nave.elemento.style.position = "static";
    nave.elemento.style.left = "auto";
    nave.elemento.style.top = "auto";
    nave.elemento.style.pointerEvents = "auto";
    nave.elemento.style.zIndex = "auto";
    applicaOrientazione(nave, 20);
    nave.celle = [];
    nave.posizionato = false;
}

function ruotaNaveSelezionata() {
    if (!naveSelezionata) {
        return;
    }

    const orientazionePrecedente = naveSelezionata.orientazione;
    naveSelezionata.orientazione = orientazionePrecedente === "orizzontale" ? "verticale" : "orizzontale";

    if (naveSelezionata.posizionato && naveSelezionata.celle.length > 0) {
        const primaCella = naveSelezionata.celle[0];
        const riga = Number(primaCella.dataset.row);
        const colonna = Number(primaCella.dataset.col);
        const nuovePosizioni = calcolaPosizioniValide(naveSelezionata, riga, colonna);

        if (nuovePosizioni) {
            rimuoviPosizione(naveSelezionata);
            posizionaNave(naveSelezionata, nuovePosizioni);
        } else {
            naveSelezionata.orientazione = orientazionePrecedente;
            const rectCella = primaCella.getBoundingClientRect();
            applicaOrientazione(naveSelezionata, rectCella.width);
        }
    } else {
        applicaOrientazione(naveSelezionata);
    }
}

function posizionaNaviNemiche() {
    naviNemicheGioco = [];
    naviNemiche.forEach((lunghezza, indice) => {
        let posizionata = false;
        let tentativi = 0;

        while (!posizionata && tentativi < 200) {
            tentativi++;
            const orizzontale = Math.random() < 0.5;
            const riga = Math.floor(Math.random() * dimensioneGriglia);
            const colonna = Math.floor(Math.random() * dimensioneGriglia);
            const posizioni = [];
            let valida = true;

            for (let offset = 0; offset < lunghezza; offset++) {
                const nuovaRiga = orizzontale ? riga : riga + offset;
                const nuovaColonna = orizzontale ? colonna + offset : colonna;

                if (nuovaRiga >= dimensioneGriglia || nuovaColonna >= dimensioneGriglia || matriceOccupazione[nuovaRiga][nuovaColonna]) {
                    valida = false;
                    break;
                }

                posizioni.push({ riga: nuovaRiga, colonna: nuovaColonna });
            }

            if (valida && posizioni.length === lunghezza) {
                posizioni.forEach(({ riga, colonna }) => {
                    matriceOccupazione[riga][colonna] = true;
                });
                naviNemicheGioco.push({
                    lunghezza,
                    celle: posizioni,
                    colpite: 0,
                    affondata: false,
                    elemento: document.getElementById("nn" + indice)
                });
                posizionata = true;
            }
        }
    });
}

function tutteLeNaviPosizionate() {
    return naviUtente.every((nave) => nave.posizionato);
}

function aggiornaTimer() {
    const elementoTimer = document.getElementById("timerPartita");
    if (!elementoTimer) {
        return;
    }

    const minuti = String(Math.floor(tempoPartita / 60)).padStart(2, "0");
    const secondi = String(tempoPartita % 60).padStart(2, "0");
    elementoTimer.textContent = `Tempo: ${minuti}:${secondi}`;
}

function aggiornaStatistiche() {
    const elementoTentativi = document.getElementById("conteggioTentativi");
    if (elementoTentativi) {
        elementoTentativi.textContent = `Tentativi: ${tentativiEffettuati}`;
    }
}

function avviaTimer() {
    fermaTimer();
    tempoPartita = 0;
    aggiornaTimer();
    timerPartita = window.setInterval(() => {
        tempoPartita++;
        aggiornaTimer();
    }, 1000);
}

function fermaTimer() {
    if (timerPartita) {
        window.clearInterval(timerPartita);
        timerPartita = null;
    }
}

function terminaPartita(messaggio) {
    fermaTimer();
    partitaTerminata = true;
    partitaInCorso = false;
    document.getElementById("istruzioni").innerHTML = messaggio;
    document.getElementById("btnStart").disabled = false;
    document.getElementById("btnStart").textContent = "Ricomincia";
    document.getElementById("btnStart").classList.remove("btn-success");
    document.getElementById("btnStart").classList.add("btn-primary");
    document.getElementById("btnRuota").classList.add("d-none");
}

function mostraMessaggioAffondamento(testo) {
    const messaggio = document.getElementById("messaggioAffondamento");
    messaggio.textContent = testo;
    messaggio.classList.remove("d-none");
    window.setTimeout(() => {
        messaggio.classList.add("d-none");
    }, 1800);
}

function segnaNaveAffondata(nave) {
    if (!nave || !nave.elemento || !nave.celle) {
        return;
    }

    nave.affondata = true;
    nave.elemento.classList.add("affondata");
    nave.elemento.textContent = "AFFONDATA";
    nave.elemento.style.display = "flex";
    nave.elemento.style.alignItems = "center";
    nave.elemento.style.justifyContent = "center";
    nave.elemento.style.fontSize = "11px";
    nave.elemento.style.fontWeight = "700";
    nave.elemento.style.color = "#fff";

    const celleDelCampo = nave.elemento.classList.contains("naveNemica") ? celleGrigliaAvversaria : celleGrigliaAmica;

    nave.celle.forEach((posizione) => {
        const cella = celleDelCampo.find((elemento) => Number(elemento.dataset.row) === posizione.riga && Number(elemento.dataset.col) === posizione.colonna);
        if (cella) {
            cella.classList.add("nave-affondata");
            if (!cella.textContent) {
                cella.textContent = "☠";
            }
        }
    });
}

function controllaAffondamento(nave, tipo) {
    if (!nave || nave.affondata) {
        return false;
    }

    const tutteColpite = nave.celle.every((posizione) => {
        if (tipo === "nemica") {
            return celleGrigliaAvversaria.some((cella) => Number(cella.dataset.row) === posizione.riga && Number(cella.dataset.col) === posizione.colonna && cella.dataset.stato === "colpita");
        }
        return celleGrigliaAmica.some((cella) => Number(cella.dataset.row) === posizione.riga && Number(cella.dataset.col) === posizione.colonna && cella.dataset.stato === "colpita");
    });

    if (tutteColpite) {
        nave.affondata = true;
        segnaNaveAffondata(nave);
        mostraMessaggioAffondamento(tipo === "nemica" ? "Hai affondato una nave nemica!" : "Una nave tua è stata affondata!");
        return true;
    }

    return false;
}

function eseguiAttaccoUtente(cella) {
    const riga = Number(cella.dataset.row);
    const colonna = Number(cella.dataset.col);
    tentativiEffettuati++;
    aggiornaStatistiche();

    const naveNemica = naviNemicheGioco.find((nave) => nave.celle.some((posizione) => posizione.riga === riga && posizione.colonna === colonna));

    cella.dataset.stato = "colpita";
    if (naveNemica) {
        naveNemica.colpite++;
        cella.classList.add("colpita");
        cella.textContent = "✕";
        if (controllaAffondamento(naveNemica, "nemica")) {
            if (naviNemicheGioco.every((nave) => nave.affondata)) {
                terminaPartita("Hai vinto! Tutte le navi avversarie sono state affondate.");
                return;
            }
        }
    } else {
        cella.classList.add("mancata");
        cella.textContent = "•";
    }

    turno = "nemico";
    document.getElementById("istruzioni").innerHTML = "Turno del nemico...";
    window.setTimeout(eseguiAttaccoNemico, 700);
}

function eseguiAttaccoNemico() {
    const celleNonVisitate = Array.from(celleGrigliaAmica).filter((cella) => !cella.dataset.stato);

    if (celleNonVisitate.length === 0) {
        terminaPartita("Pareggio: tutte le celle sono state attaccate.");
        return;
    }

    const cella = celleNonVisitate[Math.floor(Math.random() * celleNonVisitate.length)];
    const riga = Number(cella.dataset.row);
    const colonna = Number(cella.dataset.col);

    cella.dataset.stato = "colpita";

    if (cella.dataset.shipId) {
        cella.classList.add("colpita");
        cella.textContent = "✕";
        const naveAmica = naviUtente.find((nave) => nave.id === cella.dataset.shipId);
        if (naveAmica) {
            naveAmica.colpite = (naveAmica.colpite || 0) + 1;
            if (controllaAffondamento(naveAmica, "amica")) {
                if (naviUtente.every((nave) => nave.affondata)) {
                    terminaPartita("Hai perso! Il nemico ha affondato tutte le tue navi.");
                    return;
                }
            }
        }
    } else {
        cella.classList.add("mancata");
        cella.textContent = "•";
    }

    turno = "utente";
    document.getElementById("istruzioni").innerHTML = "Il tuo turno: scegli una cella dell'avversario";
}

function gestisciClickStart() {
    if (partitaTerminata) {
        inizializzaGioco();
        return;
    }

    Start();
}

function Start() {
    if (!tutteLeNaviPosizionate()) {
        document.getElementById("istruzioni").innerHTML = "Posiziona tutte le navi prima di iniziare il gioco.";
        return;
    }

    partitaTerminata = false;
    document.getElementById("btnStart").disabled = true;
    document.getElementById("btnRuota").classList.add("d-none");
    document.getElementById("btnStart").textContent = "Finito";
    document.getElementById("btnStart").classList.remove("btn-primary");
    document.getElementById("btnStart").classList.add("btn-success");
    partitaInCorso = true;
    turno = "utente";
    posizionaNaviNemiche();
    avviaTimer();
    document.getElementById("istruzioni").innerHTML = "Inizia il gioco: scegli una cella sull'avversario";
}