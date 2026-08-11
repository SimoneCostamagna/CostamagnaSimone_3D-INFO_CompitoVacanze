"use strict"

// --- ELEMENTI DEL DOM ED ELEMENTI GLOBALI ---
const griglia1 = document.getElementById("GrigliaAvversaria");
const griglia2 = document.getElementById("GrigliaAmica");
let dimensioneGriglia = 8;

// Matrici booleane per tracciare le celle occupate (true/false)
let matriceOccupazione = [];      // Per la griglia nemica
let matriceOccupazioneAmica = []; // Per la griglia amica

// Lunghezze delle navi disponibili nel gioco
let naviAmiche = [1, 2, 3, 4, 5];
let naviNemiche = [1, 2, 3, 4, 5];

// Array di stato del gioco
let naviUtente = [];          // Oggetti delle navi dell'utente
let naviNemicheGioco = [];    // Oggetti delle navi generate per il nemico
let naveSelezionata = null;    // Riferimento alla nave attualmente scelta dall'utente
let celleGrigliaAmica = [];   // Array di tutti gli elementi DOM delle celle amiche
let celleGrigliaAvversaria = []; // Array di tutti gli elementi DOM delle celle nemiche

// Variabili di stato della partita e timer
let partitaInCorso = false;
let turno = "utente";
let timerPartita = null;
let tempoPartita = 0;
let tentativiEffettuati = 0;
let partitaTerminata = false;

// Avvio automatico al caricamento della pagina
window.onload = () => {
    inizializzaGioco();
    document.getElementById("btnRuota").addEventListener("click", ruotaNaveSelezionata);
    document.getElementById("btnRuota").classList.add("d-none");
};

/**
 * Resetta lo stato di gioco e rigenera griglie e navi.
 */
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

    // Inizializza le matrici di occupazione con valori 'false'
    matriceOccupazione = Array.from({ length: dimensioneGriglia }, () => Array(dimensioneGriglia).fill(false));
    matriceOccupazioneAmica = Array.from({ length: dimensioneGriglia }, () => Array(dimensioneGriglia).fill(false));

    // Pulizia del DOM delle vecchie griglie e menu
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

    // Calcola e imposta dinamicamente la dimensione delle celle nel CSS
    document.documentElement.style.setProperty("--dimensione-cella", `${Math.min(50, Math.floor(420 / dimensioneGriglia))}px`);

    // Generazione dinamica delle griglie di gioco
    generaGriglia(griglia1);
    generaGriglia(griglia2);
    celleGrigliaAmica = Array.from(griglia2.querySelectorAll(".cella"));
    celleGrigliaAvversaria = Array.from(griglia1.querySelectorAll(".cella"));
    caricaNavi();
}

/**
 * Crea la struttura a righe e colonne HTML della griglia salvando i dati direttamente nelle proprietà dell'oggetto DOM.
 */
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
            colonna.classList.add("col", "cella");
            colonna.id = "colonna";
            
            // Proprietà dirette dell'elemento DOM (Nessun dataset)
            colonna.riga = i;
            colonna.colonna = j;
            colonna.griglia = Griglia.id === "GrigliaAmica" ? "amica" : "avversaria";
            colonna.stato = null;
            colonna.shipId = null;

            colonna.addEventListener("click", gestisciClickCella);
            riga.append(colonna);
        }
    }
}

/**
 * Genera gli elementi visivi delle navi nei menu laterali usando proprietà dirette.
 */
function caricaNavi() {
    // Genera lista navi nemiche
    for (let i = 0; i < naviNemiche.length; i++) {
        const nave = document.createElement("div");
        nave.classList.add("naveNemica");
        nave.id = "nn" + i;
        nave.idNave = "nn" + i;
        nave.style.width = 20 * (i + 1) + "px";
        document.getElementById("NaviNemiche").appendChild(nave);
    }

    // Genera lista navi amiche e istanzia l'oggetto di tracciamento
    const contenitore = document.getElementById("NaviAmiche");
    for (let i = 0; i < naviAmiche.length; i++) {
        const nave = document.createElement("div");
        nave.classList.add("naveAmica");
        nave.idNave = "na" + i;
        nave.lunghezzaNave = naviAmiche[i];
        nave.style.width = 20 * (i + 1) + "px";
        nave.addEventListener("click", selezionaNave);
        contenitore.appendChild(nave);

        naviUtente.push({
            id: nave.idNave,
            lunghezza: naviAmiche[i],
            elemento: nave,
            posizionato: false,
            celle: [],
            orientazione: "orizzontale"
        });
    }
}

/**
 * Ridimensiona visivamente l'elemento nave in base all'orientazione e alla dimensione della cella.
 */
function applicaOrientazione(nave, dimensioneCella = 20) {
    if (!nave || !nave.elemento) return;

    if (nave.orientazione === "verticale") {
        nave.elemento.style.width = dimensioneCella + "px";
        nave.elemento.style.height = (dimensioneCella * nave.lunghezza) + "px";
    } else {
        nave.elemento.style.width = (dimensioneCella * nave.lunghezza) + "px";
        nave.elemento.style.height = dimensioneCella + "px";
    }

    nave.elemento.style.transform = "rotate(0deg)";
}

/**
 * Gestisce la selezione di una nave amica prima del posizionamento.
 */
function selezionaNave(event) {
    if (partitaInCorso) return;

    event.stopPropagation();

    const naveTarget = event.currentTarget;

    // Deseleziona la nave precedente se presente
    if (naveSelezionata && naveSelezionata.id !== naveTarget.idNave) {
        naveSelezionata.elemento.classList.remove("nave-selezionata");
    }

    naveSelezionata = naviUtente.find((nave) => nave.id === naveTarget.idNave);

    if (!naveSelezionata) return;

    naveSelezionata.elemento.classList.add("nave-selezionata");
    document.getElementById("btnRuota").classList.remove("d-none");
}

/**
 * Gestisce i click sulle celle sia in fase di posizionamento che durante il gioco.
 */
function gestisciClickCella(event) {
    const cella = event.currentTarget;

    // FASE DI GIOCO: Gestione degli attacchi dell'utente
    if (partitaInCorso) {
        if (cella.griglia !== "avversaria" || turno !== "utente" || cella.stato) {
            return;
        }
        eseguiAttaccoUtente(cella);
        return;
    }

    // FASE DI PREPARAZIONE: Posizionamento o re-selezione navi amiche
    if (cella.griglia !== "amica") return;

    // Se si clicca su una nave già posizionata, la si seleziona di nuovo
    const shipId = cella.shipId;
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

    if (!naveSelezionata) return;

    const riga = cella.riga;
    const colonna = cella.colonna;
    const posizioni = calcolaPosizioniValide(naveSelezionata, riga, colonna);

    if (!posizioni) return;

    posizionaNave(naveSelezionata, posizioni);
    naveSelezionata.elemento.classList.remove("nave-selezionata");
    naveSelezionata = null;
    document.getElementById("btnRuota").classList.add("d-none");
}

/**
 * Verifica se la nave può essere posizionata a partire dalla riga/colonna data.
 */
function calcolaPosizioniValide(nave, riga, colonna) {
    const posizioni = [];
    const celleCorrenti = nave.posizionato ? nave.celle : [];

    for (let offset = 0; offset < nave.lunghezza; offset++) {
        const nuovaRiga = nave.orientazione === "verticale" ? riga + offset : riga;
        const nuovaColonna = nave.orientazione === "orizzontale" ? colonna + offset : colonna;

        // Controllo dei confini della griglia
        if (nuovaRiga < 0 || nuovaRiga >= dimensioneGriglia || nuovaColonna < 0 || nuovaColonna >= dimensioneGriglia) {
            return null;
        }

        const cella = celleGrigliaAmica.find((elemento) => elemento.riga === nuovaRiga && elemento.colonna === nuovaColonna);
        if (!cella) return null;

        // Controllo sovrapposizione con altre navi
        const eGiaOccupataDallaNave = celleCorrenti.some((elemento) => elemento.riga === nuovaRiga && elemento.colonna === nuovaColonna);
        if (!eGiaOccupataDallaNave && matriceOccupazioneAmica[nuovaRiga][nuovaColonna]) {
            return null;
        }

        posizioni.push(cella);
    }

    return posizioni;
}

/**
 * Inserisce fisicamente la nave nella griglia calcolando la posizione 
 * tramite l'indice moltiplicato per la dimensione della cella.
 */
function posizionaNave(nave, posizioni) {
    if (nave.posizionato) {
        rimuoviPosizione(nave);
    }

    // Aggiorna la matrice e le proprietà delle celle
    posizioni.forEach((cella) => {
        const riga = cella.riga;
        const colonna = cella.colonna;
        cella.classList.add("nave-posizionata");
        cella.shipId = nave.id;
        matriceOccupazioneAmica[riga][colonna] = true;
    });

    const contenitoreGriglia = griglia2.querySelector(".grid");
    contenitoreGriglia.style.position = "relative";

    // Sposta l'elemento HTML all'interno del contenitore della griglia
    if (nave.elemento.parentElement) {
        nave.elemento.parentElement.removeChild(nave.elemento);
    }
    contenitoreGriglia.appendChild(nave.elemento);

    // Calcolo matematico basato sull'indice della prima cella
    const primaCella = posizioni[0];
    const dimCella = Math.min(50, Math.floor(420 / dimensioneGriglia));

    const left = primaCella.colonna * dimCella;
    const top = primaCella.riga * dimCella;

    // Applicazione stili per sovrapporre la nave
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

/**
 * Rimuove una nave dalla griglia e la riporta nel menu laterale.
 */
function rimuoviPosizione(nave) {
    if (!nave.posizionato) return;

    nave.celle.forEach((cella) => {
        const riga = cella.riga;
        const colonna = cella.colonna;
        cella.classList.remove("nave-posizionata");
        cella.shipId = null;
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

/**
 * Ruota la nave selezionata (Orizzontale <-> Verticale).
 */
function ruotaNaveSelezionata() {
    if (!naveSelezionata) return;

    const orientazionePrecedente = naveSelezionata.orientazione;
    naveSelezionata.orientazione = orientazionePrecedente === "orizzontale" ? "verticale" : "orizzontale";

    if (naveSelezionata.posizionato && naveSelezionata.celle.length > 0) {
        const primaCella = naveSelezionata.celle[0];
        const riga = primaCella.riga;
        const colonna = primaCella.colonna;
        const nuovePosizioni = calcolaPosizioniValide(naveSelezionata, riga, colonna);

        if (nuovePosizioni) {
            rimuoviPosizione(naveSelezionata);
            posizionaNave(naveSelezionata, nuovePosizioni);
        } else {
            // Se la rotazione è bloccata, ripristina l'orientazione precedente
            naveSelezionata.orientazione = orientazionePrecedente;
            const dimCella = Math.min(50, Math.floor(420 / dimensioneGriglia));
            applicaOrientazione(naveSelezionata, dimCella);
        }
    } else {
        applicaOrientazione(naveSelezionata);
    }
}

/**
 * Algoritmo casuale per il posizionamento delle navi nemiche.
 */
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

// --- GESTIONE TIMER E STATISTICHE ---
function aggiornaTimer() {
    const elementoTimer = document.getElementById("timerPartita");
    if (!elementoTimer) return;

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

/**
 * Aggiorna l'interfaccia quando una nave viene completamente affondata.
 */
function segnaNaveAffondata(nave) {
    if (!nave || !nave.elemento || !nave.celle) return;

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
        const cella = celleDelCampo.find((elemento) => elemento.riga === posizione.riga && elemento.colonna === posizione.colonna);
        if (cella) {
            cella.classList.add("nave-affondata");
            if (!cella.textContent) {
                cella.textContent = "☠";
            }
        }
    });
}

/**
 * Controlla se tutte le celle di una nave specifica sono state colpite.
 */
function controllaAffondamento(nave, tipo) {
    if (!nave || nave.affondata) return false;

    const tutteColpite = nave.celle.every((posizione) => {
        if (tipo === "nemica") {
            return celleGrigliaAvversaria.some((cella) => cella.riga === posizione.riga && cella.colonna === posizione.colonna && cella.stato === "colpita");
        }
        return celleGrigliaAmica.some((cella) => cella.riga === posizione.riga && cella.colonna === posizione.colonna && cella.stato === "colpita");
    });

    if (tutteColpite) {
        nave.affondata = true;
        segnaNaveAffondata(nave);
        mostraMessaggioAffondamento(tipo === "nemica" ? "Hai affondato una nave nemica!" : "Una nave tua è stata affondata!");
        return true;
    }

    return false;
}

/**
 * Logica di attacco del giocatore sulla griglia nemica.
 */
function eseguiAttaccoUtente(cella) {
    const riga = cella.riga;
    const colonna = cella.colonna;
    tentativiEffettuati++;
    aggiornaStatistiche();

    const naveNemica = naviNemicheGioco.find((nave) => nave.celle.some((posizione) => posizione.riga === riga && posizione.colonna === colonna));

    cella.stato = "colpita";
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

    // Passaggio del turno alla CPU
    turno = "nemico";
    document.getElementById("istruzioni").innerHTML = "Turno del nemico...";
    window.setTimeout(eseguiAttaccoNemico, 700);
}

/**
 * Logica di attacco casuale dell'IA/CPU sulla griglia amica.
 */
function eseguiAttaccoNemico() {
    const celleNonVisitate = Array.from(celleGrigliaAmica).filter((cella) => !cella.stato);

    if (celleNonVisitate.length === 0) {
        terminaPartita("Pareggio: tutte le celle sono state attaccate.");
        return;
    }

    // Selezione di una cella casuale non ancora attaccata
    const cella = celleNonVisitate[Math.floor(Math.random() * celleNonVisitate.length)];
    const riga = cella.riga;
    const colonna = cella.colonna;

    cella.stato = "colpita";

    if (cella.shipId) {
        cella.classList.add("colpita");
        cella.textContent = "✕";
        const naveAmica = naviUtente.find((nave) => nave.id === cella.shipId);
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

    // Ritorno del turno all'utente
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

/**
 * Avvia ufficialmente la partita dopo aver controllato che il posizionamento sia completo.
 */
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