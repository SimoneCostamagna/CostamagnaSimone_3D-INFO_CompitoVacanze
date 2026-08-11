# DOCUMENTAZIONE E RELAZIONE DI PROGETTO
## BATTAGLIA NAVALE

---

### 1. LINK REPOSITORY GITHUB
* **Repository GitHub:** [CostamagnaSimone_3D-INFO_CompitoVacanze](https://github.com/SimoneCostamagna/CostamagnaSimone_3D-INFO_CompitoVacanze.git)

---

### 2. DESCRIZIONE DEL PROGETTO

* **Tema scelto:**
  * Gioco della Battaglia Navale sviluppato in HTML, CSS, JavaScript e Bootstrap.
  * Interfaccia moderna e scura con dettagli verdi per la flotta amica e rossi per i colpi/flotta avversaria.

* **Dimensione della griglia:**
  * **8 x 8 celle** (calcolate e ridimensionate dinamicamente tramite CSS Custom Properties).

* **Numero e dimensione delle navi:**
  * **5 navi** sia per l'Utente che per la CPU, con lunghezze da 1 a 5 celle:
    * **Nave 1:** dimensione 1 cella
    * **Nave 2:** dimensione 2 celle
    * **Nave 3:** dimensione 3 celle
    * **Nave 4:** dimensione 4 celle
    * **Nave 5:** dimensione 5 celle

* **Modalità di posizionamento delle navi:**
  * **Utente:** Posizionamento manuale tramite click sulla griglia amica con supporto alla rotazione (Orizzontale / Verticale).
  * **CPU (Avversario):** Posizionamento casuale ed automatico generato tramite algoritmo con validazione delle collisioni all'inizio del gioco.

* **Tipo di temporizzazione usata:**
  * Cronometro (formato `Minuti:Secondi`).

* **Elementi creati dinamicamente con JavaScript:**
  * Generazione dinamica della griglia di gioco e delle celle.
  * Assegnazione delle informazioni delle celle tramite proprietà dirette dell'oggetto DOM (`riga`, `colonna`, `griglia`, `stato`, `shipId`).
  * Generazione delle navi nei menu laterali e sovrapposizione visiva assoluta sulle celle durante il posizionamento.
  * Marcatori di tiro dinamici (Colpito ✕, Acqua •, Affondato ☠).
  * Aggiornamento in tempo reale del cronometro di partita e del contatore dei tentativi.

* **Funzionalità facoltative aggiunte:**
  * Pulsante fluttuante per la rotazione dell'orientazione della nave (Orizzontale / Verticale).
  * Notifica visiva temporizzata all'affondamento di ogni nave (*"Hai affondato una nave nemica!"*).

---

### 3. DIFFICOLTÀ INCONTRATE E SOLUZIONI

* **Difficoltà:**
  * Gestione del posizionamento e dell'orientamento visivo delle navi nella griglia (passaggio tra orizzontale e verticale).

> **Soluzione:**
> Inversione dinamica delle proprietà `width` ed `height` calcolate sulle dimensioni effettive delle celle e posizionamento assoluto calcolato direttamente con le formule:
> * `left = colonna * dimensioneCella`
> * `top = riga * dimensioneCella`