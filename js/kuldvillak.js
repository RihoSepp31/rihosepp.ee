
document.addEventListener("DOMContentLoaded", () => {
  let categories = [];
  let questions = {};
  let answers = {};
  let scores = {};
  let usedQuestions = 0;
  let totalQuestions = 0;
  let finalQuestion = "";
  let finalAnswer = "";
  let currentBuzzerTeam = null;
  let questionTimer = null;
  let timeLeft = 10;
  let finalWagers = {};
  let silverQuestion = null;
  let scoreSync = Promise.resolve();
  const singleMode = () => document.body.classList.contains("single-mode");
  const activeResponder = document.getElementById("activeResponder");
  const questionControls = document.getElementById("questionControls");
  function resetQuestionControls() {
    closeModalBtn.hidden = true;
    activeResponder.textContent = "Ootame vastamisõigust…";
    questionControls.open = true;
    timerDisplay.hidden = false;
    correctBtn.style.display = "none";
    wrongBtn.style.display = "none";
    noAnswerBtn.style.display = "none";
    showAnswerBtn.style.display = "inline-block";
  }
  function showConfetti(container) {
    const layer = document.createElement("div");
    layer.className = "victory-confetti";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement("i");
      piece.style.setProperty("--x", `${(i * 37) % 100}%`);
      piece.style.setProperty("--delay", `${(i % 9) * 0.13}s`);
      piece.style.setProperty("--spin", `${360 + (i % 5) * 180}deg`);
      piece.style.setProperty("--piece", ["#ffd700", "#fff3b0", "#e8a82d", "#74b9ff"][i % 4]);
      layer.appendChild(piece);
    }
    container.appendChild(layer);
    setTimeout(() => layer.remove(), 6500);
  }

  // ==========================================
  // HTML ELEMENDID
  // ==========================================

  const setupSection = document.getElementById("setupSection");
  const rulesSection = document.getElementById("rulesSection");
  const startGameBtn = document.getElementById("startGameBtn");
  const showRulesBtn = document.getElementById("showRulesBtn");
  const gameBoard = document.getElementById("gameBoard");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const modal = document.getElementById("questionModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalQuestion = document.getElementById("modalQuestion");
  const modalAnswer = document.getElementById("modalAnswer");
  const modalTeams = document.getElementById("modalTeams");
  const correctBtn = document.getElementById("correctBtn");
  const wrongBtn = document.getElementById("wrongBtn");
  const noAnswerBtn = document.getElementById("noAnswerBtn");
  const showAnswerBtn = document.getElementById("showAnswerBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const finalSection = document.getElementById("finalSection");
  const winnerDisplay = document.getElementById("winnerDisplay");
  const timerDisplay = document.getElementById("timerDisplay");

  // ==========================================
  // NUPPUDE TEGEVUSED
  // ==========================================

  startGameBtn?.addEventListener("click", setupGame);
  showRulesBtn?.addEventListener("click", showRules);
  correctBtn?.addEventListener("click", () => evaluateAnswer(true));
  wrongBtn?.addEventListener("click", () => evaluateAnswer(false));
  noAnswerBtn?.addEventListener("click", () => evaluateAnswer(null));
  showAnswerBtn?.addEventListener("click", showAnswer);
  closeModalBtn?.addEventListener("click", closeModal);

  // ==========================================
  // TESTKÜSIMUSED
  // ==========================================

  window.loadQuestionsFromJSON = function () {
    const testData = {
      categories: [
        {
          name: "Ajalugu",
          questions: [
            { q: "Mis aastal lõppes Teine maailmasõda?", a: "1945" },
            { q: "Kes oli esimene Eesti president?", a: "Konstantin Päts" },
            { q: "Millal toimus Prantsuse revolutsioon?", a: "1789" },
            { q: "Mis riik ründas Poolat 1939?", a: "Saksamaa" },
            { q: "Mis sündmus algas 1914. aastal?", a: "Esimene maailmasõda" }
          ]
        },
        {
          name: "Geograafia",
          questions: [
            { q: "Mis on maailma kõrgeim mägi?", a: "Everest" },
            { q: "Mis on Eesti pealinn?", a: "Tallinn" },
            { q: "Kui palju mandreid on maailmas?", a: "7" },
            { q: "Mis jõgi voolab läbi Pariisi?", a: "Seine" },
            { q: "Mis meri ümbritseb Eestit?", a: "Läänemeri" }
          ]
        },
        {
          name: "Teadus",
          questions: [
            { q: "Mis keemiline element on H?", a: "Vesinik" },
            { q: "Kui palju kromosoome on inimese tavapärases keharakus?", a: "46" },
            { q: "Mis planeet on Päikesesüsteemi suurim?", a: "Jupiter" },
            { q: "Kes sõnastas ülemaailmse gravitatsiooniseaduse?", a: "Isaac Newton" },
            { q: "Mis on vee keemiline valem?", a: "H2O" }
          ]
        },
        {
          name: "Sport",
          questions: [
            { q: "Kui mitu mängijat on jalgpalliväljal ühes tiimis?", a: "11" },
            { q: "Mis spordiala on Wimbledon?", a: "Tennis" },
            { q: "Kui sageli toimuvad suveolümpiamängud?", a: "4 aasta järel" },
            { q: "Mis riigis leiutati korvpall?", a: "USA" },
            { q: "Kui kõrge on korvpallikorv?", a: "3,05 meetrit" }
          ]
        },
        {
          name: "Kultuur",
          questions: [
            { q: "Kes maalis Mona Lisa?", a: "Leonardo da Vinci" },
            { q: "Millist klahvpilli mängis Mozart?", a: "Klaver" },
            { q: "Kes kirjutas Hamleti?", a: "William Shakespeare" },
            { q: "Mis riigis asub Taj Mahal?", a: "India" },
            { q: "Mis on Eesti rahvuslill?", a: "Rukkilill" }
          ]
        }
      ],
      finalQuestion: "Mis on Eesti suurim saar?",
      finalAnswer: "Saaremaa"
    };

    try {
      testData.categories.forEach((cat, i) => {
        const catIndex = i + 1;
        const catInput = document.getElementById(`category${catIndex}`);

        if (catInput) catInput.value = cat.name;

        cat.questions.forEach((item, j) => {
          const qInput = document.getElementById(`q${catIndex}-${j + 1}`);
          const aInput = document.getElementById(`a${catIndex}-${j + 1}`);

          if (qInput) qInput.value = item.q;
          if (aInput) aInput.value = item.a;
        });
      });

      document.getElementById("finalQuestionInput").value =
        testData.finalQuestion;

      document.getElementById("finalAnswerInput").value =
        testData.finalAnswer;

      alert("Testküsimused on laaditud!");
    } catch (error) {
      console.error("Küsimuste laadimine ebaõnnestus:", error);
      alert("Küsimuste laadimine ebaõnnestus.");
    }
  };

  // ==========================================
  // MÄNGUREEGLID
  // ==========================================

  function showRules() {
    const joinedPlayers = [1, 2, 3, 4].filter(i =>
      document.getElementById(`team${i}`).value.trim()
    );

    if (!window.kuldvillakOnline || joinedPlayers.length === 0) {
      alert("Loo mänguruum ja oota mängijate liitumist!");
      return;
    }

    const rulesContent = document.getElementById("rulesContent");

    rulesContent.innerHTML = `
    <h3>1. Mänguga liitumine</h3>
    <ul>
      <li>Mängus osaleb 1–4 mängijat või võistkonda.</li>
      <li>Liitu telefoniga QR-koodi kaudu.</li>
      <li>Sisesta oma nimi ja oota mängu algust.</li>
    </ul>

    <h3>2. Mängu ülesehitus</h3>
    <ul>
      <li>5 kategooriat ja 25 küsimust.</li>
      <li>Küsimuste väärtus on 100–500 punkti.</li>
      <li>Küsimused kuvatakse suurel ekraanil.</li>
    </ul>

    <h3>3. Vastamine</h3>
    <ul>
      <li>Küsimuse avamisel aktiveerub telefonis vastamisnupp.</li>
      <li>Vastamisõiguse taotlemiseks on 10 sekundit.</li>
      <li>Vastamisõiguse saanud mängijal on vastamiseks 10 sekundit.</li>
      <li>Vale vastuse või aja lõppemise korral lahutatakse punktid.</li>
      <li>Ülejäänud mängijad saavad uue vastamisvõimaluse.</li>
      <li>Samale küsimusele saab iga mängija vastata ainult ühe korra.</li>
      <li>Esimene serveris registreeritud vajutus annab vastamisõiguse.</li>
      <li>Teiste mängijate nupud lukustuvad.</li>
      <li>Vastus antakse suuliselt.</li>
      <li>Vastuse õigsuse otsustab mängujuht.</li>
    </ul>

    <h3>4. Punktiarvestus</h3>
    <ul>
      <li>Õige vastus – punktid lisatakse.</li>
      <li>Vale vastus – punktid lahutatakse.</li>
      <li>Vastamata küsimus – punktisumma ei muutu.</li>
    </ul>
    <h3>Hõbevillak</h3>
    <ul>
    <li>Mängus on üks juhuslik Hõbevillaku küsimus.</li>
    <li>Mängujuht valib vastava mängija.</li>
    <li>Mängija kinnitab telefonis oma panuse.</li>
    <li>Vastamiseks on aega 10 sekundit.</li>
    <li>Õige vastus lisab panuse, vale vastus lahutab selle.</li>
    <li>Teised mängijad sellele küsimusele vastata ei saa.</li>
    </ul>
    <h3>5. Finaalvoor</h3>
    <ul>
      <li>Iga mängija panustab oma kogutud punktidest.</li>
      <li>Finaalvastus sisestatakse telefonis 30 sekundi jooksul.</li>
      <li>Kinnitatud panust ega vastust ei saa muuta.</li>
      <li>Esitamata vastus loetakse valeks.</li>
      <li>Pärast vastamisaja lõppu avaldatakse mängijate panused ja vastused.</li>
      <li>Õige vastus lisab panustatud punktid.</li>
      <li>Vale vastus lahutab panustatud punktid.</li>
    </ul>

    <h3>6. Võitja</h3>
    <p>Võidab kõige rohkem punkte kogunud mängija või võistkond.</p>
  `;

    setupSection.style.display = "none";
    rulesSection.classList.remove("hidden");

    window.kuldvillakOnline.showRules()
      .catch(error => console.error("Firebase'i viga:", error));
  }

  // ==========================================
  // MÄNGU SEADISTAMINE
  // ==========================================

  function setupGame() {
    finalQuestion = document
      .getElementById("finalQuestionInput").value.trim();

    finalAnswer = document
      .getElementById("finalAnswerInput").value.trim();

    categories = [];
    questions = {};
    answers = {};
    scores = Object.create(null);

    usedQuestions = 0;
    currentBuzzerTeam = null;

    // Mängijate ja tiimide kogumine

    for (let i = 1; i <= 4; i++) {
      const name = document
        .getElementById(`team${i}`)?.value.trim();

      if (name) scores[name] = 0;
    }

    if (Object.keys(scores).length === 0) {
      alert("Lisa vähemalt üks mängija või tiim!");
      return;
    }

    // Kategooriate ja küsimuste kogumine

    for (let i = 1; i <= 5; i++) {
      const cat = document
        .getElementById(`category${i}`)?.value.trim();

      if (!cat) continue;

      categories.push(cat);
      questions[cat] = [];
      answers[cat] = [];

      for (let j = 1; j <= 5; j++) {
        const question = document
          .getElementById(`q${i}-${j}`)?.value.trim();

        const answer = document
          .getElementById(`a${i}-${j}`)?.value.trim();

        questions[cat].push(question || "[PUUDU]");
        answers[cat].push(answer || "[PUUDU]");
      }
    }

    totalQuestions = categories.length * 5;
    silverQuestion = {
      category: categories[Math.floor(Math.random() * categories.length)],
      index: Math.floor(Math.random() * 5)
    };

    if (totalQuestions === 0) {
      alert("Lisa vähemalt üks kategooria!");
      return;
    }

    setupSection.style.display = "none";
    rulesSection.classList.add("hidden");

    createGameBoard();
    document.body.classList.add("game-started");
    scoreDisplay.classList.remove("hidden");
    updateScores();

    gameBoard.style.display = "grid";
    window.kuldvillakOnline?.showBoard(categories)
      .catch(error => console.error("Mängulaua sünkroonimise viga:", error));
  }

  // ==========================================
  // MÄNGULAUA LOOMINE
  // ==========================================

  function createGameBoard() {
    gameBoard.innerHTML = "";

    gameBoard.style.gridTemplateColumns =
      `repeat(${categories.length}, 1fr)`;

    categories.forEach(cat => {
      const div = document.createElement("div");

      div.className = "category";
      div.textContent = cat;

      gameBoard.appendChild(div);
    });

    for (let i = 0; i < 5; i++) {
      categories.forEach(cat => {
        const cell = document.createElement("div");

        cell.className = "cell";
        cell.textContent = `${(i + 1) * 100} €`;

        cell.dataset.cat = cat;
        cell.dataset.index = i;

        cell.addEventListener("click", () => {
          openModal(cat, i, cell);
        });

        gameBoard.appendChild(cell);
      });
    }
  }

  // ==========================================
  // KÜSIMUSE AVAMINE
  // ==========================================
  const attemptedTeams = new Set();
  let pendingSilver = null;
  let silverUnsubscribe = null;

  document.getElementById("startSilverWagerBtn")
    .addEventListener("click", async () => {
      if (!pendingSilver) return;

      const select = document.getElementById("silverPlayer");
      const button = document.getElementById("startSilverWagerBtn");
      const status = document.getElementById("silverWagerStatus");
      const reveal = document.getElementById("revealSilverQuestionBtn");

      const team = select.value;

      select.disabled = true;
      button.disabled = true;
      reveal.disabled = true;

      status.textContent = `Ootame mängija ${team} panust...`;

      try {
        const playerId =
          await window.kuldvillakOnline.startSilverWager(team);

        pendingSilver.team = team;

        silverUnsubscribe?.();

        silverUnsubscribe =
          window.kuldvillakOnline.watchSilverWager(playerId, wager => {
            if (typeof wager === "number") {
              pendingSilver.wager = wager;
              window.kuldvillakOnline.showSilverWager(wager)
                .catch(error => console.error("Panuse kuvamise viga:", error));

              status.textContent =
                `${team} panustas ${wager} €`;

              reveal.disabled = false;
            }
          });

      } catch (error) {
        console.error("Hõbevillaku viga:", error);

        status.textContent = "Panustamise käivitamine ebaõnnestus!";
        select.disabled = false;
        button.disabled = false;
      }
    });
  document.getElementById("revealSilverQuestionBtn")
    .addEventListener("click", async () => {
      if (!pendingSilver || !Number.isInteger(pendingSilver.wager)) return;

      const { cat, idx, cell, team, wager } = pendingSilver;
      const reveal = document.getElementById("revealSilverQuestionBtn");

      reveal.disabled = true;

      try {
        await window.kuldvillakOnline.showQuestion(
          `HÕBEVILLAK – ${cat}`,
          questions[cat][idx],
          wager
        );
      } catch (error) {
        console.error("Hõbevillaku avamise viga:", error);
        reveal.disabled = false;
        return;
      }

      silverUnsubscribe?.();
      silverUnsubscribe = null;

      pendingSilver = null;
      silverQuestion = null;

      document.getElementById("silverSection")
        .classList.add("hidden");

      stopQuestionTimer();
      attemptedTeams.clear();
      currentBuzzerTeam = null;

      modalCategory.textContent = `HÕBEVILLAK – ${cat}`;
      modalQuestion.textContent = questions[cat][idx];
      modalAnswer.textContent = answers[cat][idx];

      modalAnswer.classList.add("hidden");

      modal.dataset.silver = "true";
      modal.dataset.currentCat = cat;
      modal.dataset.currentIdx = idx;
      modal.dataset.currentValue = wager;
      modal.currentCell = cell;

      modalTeams.replaceChildren();

      const btn = document.createElement("button");
      btn.textContent = team;
      modalTeams.appendChild(btn);

      resetQuestionControls();
      modal.classList.remove("hidden");

      timeLeft = 10;
      selectTeam(team, btn);
    });
  function openSilverWager(cat, idx, cell) {
    playSound("silver");
    window.kuldvillakOnline.showSilverIntro()
      .catch(error => console.error("Hõbevillaku animatsiooni viga:", error));
    pendingSilver = { cat, idx, cell };

    const section = document.getElementById("silverSection");
    const playerSelect = document.getElementById("silverPlayer");

    playerSelect.replaceChildren();

    Object.keys(scores).forEach(team => {
      const option = document.createElement("option");

      option.value = team;
      option.textContent = `${team} – ${scores[team]} €`;

      playerSelect.appendChild(option);
    });

    gameBoard.style.display = "none";
    section.classList.remove("hidden");
  }
  function openModal(cat, idx, cell) {
    if (cell.classList.contains("answered") || modal.currentCell || pendingSilver) return;
    if (
      silverQuestion?.category === cat &&
      silverQuestion?.index === idx
    ) {
      openSilverWager(cat, idx, cell);
      return;
    }
    attemptedTeams.clear();
    resetQuestionControls();

    stopQuestionTimer();

    modalCategory.textContent = cat;
    modalQuestion.textContent = questions[cat][idx];
    modalAnswer.textContent = answers[cat][idx];

    modalAnswer.classList.add("hidden");

    modalTeams.innerHTML = "";
    currentBuzzerTeam = null;

    correctBtn.style.display = "none";
    wrongBtn.style.display = "none";
    noAnswerBtn.style.display = "none";
    showAnswerBtn.style.display = "inline-block";

    Object.keys(scores).forEach(team => {
      const btn = document.createElement("button");

      btn.textContent = team;

      btn.addEventListener("click", () => {
        selectTeam(team, btn);
      });

      modalTeams.appendChild(btn);
    });

    modal.dataset.currentCat = cat;
    modal.dataset.currentIdx = idx;
    modal.dataset.currentValue = (idx + 1) * 100;

    modal.currentCell = cell;

    modal.classList.remove("hidden");

    timeLeft = 0;
    timerDisplay.textContent = "Valmistume…";
    showAnswerBtn.disabled = true;

    window.kuldvillakOnline?.showQuestion(
      cat,
      questions[cat][idx],
      (idx + 1) * 100
    )
      .then(() => {
        if (modal.currentCell !== cell) return;
        showAnswerBtn.disabled = false;
        startQuestionTimer();
        return window.kuldvillakOnline.openBuzzer();
      })
      .catch(error => {
        console.error("Firebase'i viga:", error);
        stopQuestionTimer();
        showAnswerBtn.disabled = false;
        activeResponder.textContent = "Ühenduse viga – näita vastust ja lõpeta küsimus või alusta uut mängu.";
      });
  }

  // ==========================================
  // VASTAMISÕIGUSE VALIMINE
  // ==========================================

  function selectTeam(team, btn) {
    if (currentBuzzerTeam || timeLeft <= 0) return;

    if (attemptedTeams.has(team)) return;

    attemptedTeams.add(team);

    currentBuzzerTeam = team;
    activeResponder.textContent = `Vastamisõigus: ${team}`;
    questionControls.open = true;
    window.kuldvillakOnline?.showWinner(team)
      .catch(error => console.error("Vastaja sünkroonimise viga:", error));

    stopQuestionTimer();

    modalTeams.querySelectorAll("button").forEach(button => {
      button.disabled = true;
      button.style.opacity = button === btn ? "1" : "0.5";
    });

    correctBtn.style.display = "inline-block";
    wrongBtn.style.display = "inline-block";
    noAnswerBtn.style.display = "none";
    timeLeft = 10;
    updateTimerDisplay();

    questionTimer = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();

      if (timeLeft <= 0) {
        stopQuestionTimer();
        evaluateAnswer(false);
      }
    }, 1000);
  }

  // ==========================================
  // KÜSIMUSE TAIMER
  // ==========================================

  function startQuestionTimer() {
    timeLeft = 10;

    updateTimerDisplay();

    questionTimer = setInterval(() => {
      timeLeft--;

      updateTimerDisplay();

      if (timeLeft <= 0) {
        stopQuestionTimer();

        if (!currentBuzzerTeam) {
          playSound("wrong");

          showAnswer();

          noAnswerBtn.style.display = "inline-block";
        }
      }
    }, 1000);
  }

  function stopQuestionTimer() {
    if (questionTimer) {
      clearInterval(questionTimer);
      questionTimer = null;
    }
  }

  function updateTimerDisplay() {
    window.kuldvillakOnline?.syncTimer(timeLeft)
      .catch(error => console.error("Taimeri sünkroonimise viga:", error));
    timerDisplay.textContent = `Aeg: ${timeLeft}`;

    timerDisplay.classList.remove("warning");

    if (timeLeft <= 3) {
      timerDisplay.style.color = "#ff4444";
      timerDisplay.style.fontSize = "28px";
      timerDisplay.style.borderColor = "#ff4444";

      timerDisplay.classList.add("warning");

    } else if (timeLeft <= 5) {
      timerDisplay.style.color = "#ffaa00";
      timerDisplay.style.fontSize = "26px";
      timerDisplay.style.borderColor = "#ffaa00";

    } else {
      timerDisplay.style.color = "#FFD700";
      timerDisplay.style.fontSize = "24px";
      timerDisplay.style.borderColor = "#FFD700";
    }
  }

  // ==========================================
  // ÕIGE VASTUSE NÄITAMINE
  // ==========================================

  function showAnswer() {
    window.kuldvillakOnline?.closeBuzzer()
      .catch(error => console.error("Firebase'i viga:", error));
    stopQuestionTimer();

    modalAnswer.classList.remove("hidden");
    timerDisplay.hidden = true;
    questionControls.open = true;
    window.kuldvillakOnline?.showAnswer(modalAnswer.textContent)
      .catch(error => console.error("Vastuse saatmise viga:", error));

    showAnswerBtn.style.display = "none";

    modalTeams.querySelectorAll("button").forEach(btn => {
      btn.disabled = true;
    });

    if (!currentBuzzerTeam) {
      activeResponder.textContent = "Keegi ei vastanud";
      noAnswerBtn.style.display = "inline-block";
      closeModalBtn.hidden = true;
    }
  }

  // ==========================================
  // VASTUSE HINDAMINE
  // ==========================================

  async function evaluateAnswer(correct) {
    stopQuestionTimer();

    if (!modal.currentCell) return;
    if (modal.currentCell.classList.contains("answered")) return;
    if (correct !== null && !currentBuzzerTeam) return;

    if (modal.dataset.evaluating === "true") return;
    modal.dataset.evaluating = "true";

    const pointValue = Number(modal.dataset.currentValue);

    correctBtn.style.display = "none";
    wrongBtn.style.display = "none";
    noAnswerBtn.style.display = "none";

    closeModalBtn.disabled = true;
    showAnswerBtn.disabled = true;

    try {
      if (correct === false && currentBuzzerTeam) {
        const team = currentBuzzerTeam;

        scores[team] -= pointValue;
        attemptedTeams.add(team);

        playSound("wrong");

        const remainingTeams = Object.keys(scores).filter(
          name => !attemptedTeams.has(name)
        );

        try {
          await window.kuldvillakOnline?.closeBuzzer();
          await window.kuldvillakOnline?.markAttempted(team);

          if (
            modal.dataset.silver !== "true" &&
            remainingTeams.length > 0 &&
            modalAnswer.classList.contains("hidden")
          ) {
            await window.kuldvillakOnline?.showWinner(null);

            currentBuzzerTeam = null;
            activeResponder.textContent = "Ootame järgmist vastajat…";
            modalTeams.replaceChildren();

            Object.keys(scores).forEach(name => {
              const btn = document.createElement("button");

              btn.textContent = name;
              btn.disabled = attemptedTeams.has(name);

              btn.addEventListener("click", () => {
                selectTeam(name, btn);
              });

              modalTeams.appendChild(btn);
            });

            updateScores();
            startQuestionTimer();

            await window.kuldvillakOnline?.openBuzzer();

            return;
          }
        } catch (error) {
          stopQuestionTimer();
          console.error("Vastamisõiguse viga:", error);
        }
      }

      if (correct === true && currentBuzzerTeam) {
        scores[currentBuzzerTeam] += pointValue;
        playSound("correct");
      }

      showAnswer();

      modal.currentCell.classList.add("answered");
      modal.currentCell.style.pointerEvents = "none";
      modal.currentCell.style.cursor = "not-allowed";

      usedQuestions++;

      updateScores();

      correctBtn.style.display = "none";
      wrongBtn.style.display = "none";
      noAnswerBtn.style.display = "none";

      activeResponder.textContent = correct === null
        ? "Keegi ei vastanud"
        : correct ? "Õige vastus!" : "Vale vastus";
      closeModalBtn.hidden = correct === null;
      questionControls.open = true;
      if (correct === null) {
        setTimeout(closeModal, 1400);
      }

    } finally {
      modal.dataset.evaluating = "false";
      closeModalBtn.disabled = false;
      showAnswerBtn.disabled = false;
    }
  }

  // ==========================================
  // KÜSIMUSE SULGEMINE
  // ==========================================

  async function closeModal() {
    if (!modal.currentCell || !modal.currentCell.classList.contains("answered") ||
        modal.dataset.closing === "true") return;
    modal.dataset.closing = "true";
    closeModalBtn.disabled = true;
    stopQuestionTimer();
    try {
      await window.kuldvillakOnline.closeBuzzer();
      await scoreSync.catch(() => { updateScores(); return scoreSync; });
      await window.kuldvillakOnline.showBoard(categories);
    } catch (error) {
      console.error("Mängulauale naasmise viga:", error);
      activeResponder.textContent = "Ühenduse viga. Proovi uuesti.";
      closeModalBtn.hidden = false;
      return;
    } finally {
      modal.dataset.closing = "false";
      closeModalBtn.disabled = false;
    }
    modal.classList.add("hidden");
    delete modal.dataset.silver;
    currentBuzzerTeam = null;
    modal.currentCell = null;
    if (usedQuestions >= totalQuestions && totalQuestions > 0) {
      showFinalSection();
    } else {
      gameBoard.style.display = "grid";
    }
  }

  // ==========================================
  // PUNKTIDE KUVAMINE
  // ==========================================

  function updateScores() {
    const snapshot = { ...scores };
    scoreSync = scoreSync.catch(() => {}).then(() => window.kuldvillakOnline.syncScores(snapshot));
    scoreSync.catch(error => console.error("Punktide sünkroonimise viga:", error));
    scoreDisplay.innerHTML = "<h3>Skoorid</h3>";

    Object.entries(scores).forEach(([team, score]) => {
      const p = document.createElement("p");

      p.textContent = `${team}: ${score} €`;

      if (score > 0) {
        p.style.color = "#90EE90";
      } else if (score < 0) {
        p.style.color = "#FFB6C1";
      }

      scoreDisplay.appendChild(p);
    });

    const resetBtn = document.createElement("button");

    resetBtn.textContent = "Alusta uut mängu";

    resetBtn.onclick = () => {
      if (confirm("Kas soovid alustada uut mängu?")) {
        location.reload();
      }
    };

    scoreDisplay.appendChild(resetBtn);
  }

  // ==========================================
  // FINAALVOOR
  // ==========================================

  function showFinalSection() {
    if (!finalQuestion || totalQuestions === 0) {
      showWinner();
      return;
    }

    gameBoard.style.display = "none";

    finalSection.innerHTML = `
      <h2 class="final-title">Finaalvoor</h2>

      <p>Kõik põhiküsimused on vastatud!</p>

      <button id="startWagerPhaseBtn" class="final-btn">
        Alusta panustamist
      </button>
    `;

    finalSection.classList.remove("hidden");

    document
      .getElementById("startWagerPhaseBtn")
      .addEventListener("click", startWagerPhase);
  }

  // ==========================================
  // FINAALI PANUSTAMINE
  // ==========================================

  async function startWagerPhase() {
    finalSection.innerHTML = `
        <h2 class="final-title">Finaalvoor – panustamine</h2>
        <p>Ootame mängijate panuseid telefonist...</p>
    `;

    const inputs = [];

    Object.keys(scores).forEach(team => {
      const container = document.createElement("div");
      container.className = "team-wager";

      const title = document.createElement("h3");
      title.textContent = `${team} – ${scores[team]} €`;

      const input = document.createElement("input");
      input.type = "number";
      input.className = "wagerInput";
      input.dataset.team = team;
      input.placeholder = "Ootab panust...";
      input.readOnly = true;
      if (singleMode()) {
        input.hidden = true;
        title.textContent += " · ootab panust";
      }
      inputs.push(input);

      container.appendChild(title);
      container.appendChild(input);
      finalSection.appendChild(container);
    });

    const button = document.createElement("button");
    button.className = "final-btn";
    button.textContent = "Näita finaalküsimust";
    button.disabled = true;

    finalSection.appendChild(button);

    try {
      await window.kuldvillakOnline.showFinalStage("final-wager");

      const unsubscribe = window.kuldvillakOnline.watchFinalWagers(wagers => {
        inputs.forEach(input => {
          const wager = wagers[input.dataset.team];
          input.value = typeof wager === "number" ? wager : "";
          if (singleMode()) {
            const team = input.dataset.team;
            input.previousElementSibling.textContent = `${team} – ${scores[team]} € · ${typeof wager === "number" ? "panus kinnitatud" : "ootab panust"}`;
          }
        });

        button.disabled = !inputs.every(input => input.value !== "");
      });

      button.addEventListener("click", () => {
        unsubscribe();
        showFinalQuestion();
      });

    } catch (error) {
      console.error("Panustamise viga:", error);
    }
  }

  // ==========================================
  // FINAALKÜSIMUSE KUVAMINE
  // ==========================================

  async function showFinalQuestion() {
    const wagers = document.querySelectorAll(".wagerInput");

    finalWagers = Object.create(null);

    for (const input of wagers) {
      const team = input.dataset.team;
      const wager = Number(input.value);

      if (
        input.value.trim() === "" ||
        !Number.isInteger(wager) ||
        wager < 0 ||
        wager > Math.max(0, scores[team])
      ) {
        alert(`Kontrolli mängija ${team} panust!`);
        return;
      }

      finalWagers[team] = wager;
    }

    finalSection.innerHTML = `
      <h2 class="final-title">Finaalküsimus</h2>

      <div class="final-question-container">
        <p id="finalQuestionText" class="final-question"></p>
      </div>

      <button id="startFinalTimerBtn" class="final-btn timer-btn">
        Käivita 30 sekundi taimer
      </button>

      <div id="finalTimerDisplay" class="final-timer hidden">
        Aeg: 30
      </div>
    `;

    document.getElementById("finalQuestionText").textContent =
      finalQuestion;
    const startBtn = document.getElementById("startFinalTimerBtn");
    startBtn.addEventListener("click", startFinalTimer);
    startBtn.disabled = true;
    const publish = async () => {
      try {
        await window.kuldvillakOnline.showFinalStage("final-question", { question: finalQuestion, timeLeft: 30 });
        startBtn.disabled = false;
      } catch (error) {
        console.error("Finaalküsimuse viga:", error);
        const retry = document.createElement("button");
        retry.textContent = "Proovi küsimus uuesti avaldada";
        retry.onclick = () => { retry.remove(); publish(); };
        finalSection.appendChild(retry);
      }
    };
    await publish();
  }

  // ==========================================
  // FINAALI TAIMER JA MUUSIKA
  // ==========================================

  async function startFinalTimer() {
    const btn = document.getElementById("startFinalTimerBtn");

    const timer = document.getElementById("finalTimerDisplay");

    btn.disabled = true;
    btn.textContent = "Taimer käib...";
    try {
      await window.kuldvillakOnline.startFinalAnswering();
    } catch (error) {
      console.error("Finaali käivitamise viga:", error);
      btn.disabled = false;
      btn.textContent = "Käivita 30 sekundi taimer";
      return;
    }

    timer.classList.remove("hidden");

    const music = document.getElementById("finalMusic");

    if (music) {
      music.currentTime = 0;

      music.play().catch(error => {
        console.log("Muusika esitamine ebaõnnestus:", error);
      });
    }

    let remaining = 30;

    timer.textContent = `Aeg: ${remaining}`;
    window.kuldvillakOnline?.syncFinalTimer(remaining)
      .catch(error => console.error("Finaali taimeri viga:", error));

    const interval = setInterval(() => {
      remaining--;

      timer.textContent = `Aeg: ${remaining}`;

      window.kuldvillakOnline?.syncFinalTimer(remaining)
        .catch(error => console.error("Finaali taimeri viga:", error));

      if (remaining <= 10) {
        timer.style.color = "#ff4444";
      }

      if (remaining <= 0) {
        clearInterval(interval);

        if (music) {
          music.pause();
        }

        timer.textContent = "AEG LÄBI!";
        window.kuldvillakOnline?.showFinalStage("final-closed", {
          question: finalQuestion,
          timeLeft: 0
        }).catch(error => console.error("Finaali sulgemise viga:", error));

        const button = document.createElement("button");

        button.className = "final-btn";
        button.textContent = "Näita vastust ja alusta hindamist";

        button.addEventListener("click", showAnswerPhase);

        finalSection.appendChild(button);
      }
    }, 1000);
  }

  // ==========================================
  // FINAALI VASTUSTE HINDAMINE
  // ==========================================

  async function showAnswerPhase() {
    const finalAnswers =
      await window.kuldvillakOnline.getFinalAnswers()
        .catch(error => {
          console.error("Finaalvastuste laadimise viga:", error);
          alert("Vastuste laadimine ebaõnnestus. Proovi uuesti.");
          return null;
        });

    if (!finalAnswers) return;
    finalSection.innerHTML = `
      <h2 class="final-title">Finaalvooru hindamine</h2>

      <div class="admin-info">
        <strong>Õige vastus:</strong>
        <p id="correctFinalAnswer"></p>
      </div>
    `;

    document.getElementById("correctFinalAnswer").textContent =
      finalAnswer;
    window.kuldvillakOnline?.showFinalStage("final-answer", {
      question: finalQuestion,
      answer: finalAnswer,
      results: Object.keys(scores).map(team => ({
        name: team,
        wager: finalWagers[team] || 0,
        answer: finalAnswers[team] || "Vastus puudub"
      }))
    }).catch(error => console.error("Finaalvastuse viga:", error));

    const teams = Object.keys(scores);

    let evaluatedTeams = 0;

    const winnerBtn = document.createElement("button");

    winnerBtn.className = "final-btn";
    winnerBtn.textContent = "Näita lõplikku võitjat";
    winnerBtn.style.display = "none";

    winnerBtn.addEventListener("click", showFinalWinner);

    teams.forEach(team => {
      const wager = finalWagers[team] || 0;

      const container = document.createElement("div");

      container.className = "team-result";

      const title = document.createElement("h3");

      title.textContent = team;

      const info = document.createElement("p");

      info.textContent =
        `Skoor: ${scores[team]} € | Panus: ${wager} €`;

      const correct = document.createElement("button");

      correct.className = "result-btn";
      correct.textContent = `Õige (+${wager} €)`;
      correct.disabled = !finalAnswers[team];

      const wrong = document.createElement("button");

      wrong.className = "result-btn wrong-result";
      wrong.textContent = `Vale (-${wager} €)`;

      const result = document.createElement("p");

      function markAnswer(isCorrect) {
        if (wrong.disabled) return;
        if (isCorrect && !finalAnswers[team]) return;

        scores[team] += isCorrect ? wager : -wager;

        correct.disabled = true;
        wrong.disabled = true;

        result.textContent = `Uus skoor: ${scores[team]} €`;

        result.style.color = isCorrect
          ? "#90EE90"
          : "#FFB6C1";

        container.style.borderColor = isCorrect
          ? "#90EE90"
          : "#FF6B6B";

        playSound(isCorrect ? "correct" : "wrong");

        evaluatedTeams++;

        updateScores();

        if (evaluatedTeams === teams.length) {
          winnerBtn.style.display = "inline-block";
        }
      }

      correct.addEventListener("click", () => markAnswer(true));

      wrong.addEventListener("click", () => markAnswer(false));

      container.appendChild(title);
      container.appendChild(info);
      const playerAnswer = document.createElement("p");

      playerAnswer.textContent =
        "Mängija vastus: " +
        (finalAnswers[team] || "Vastus puudub");

      playerAnswer.style.color = "#FFD700";
      playerAnswer.style.fontSize = "22px";
      playerAnswer.style.fontWeight = "bold";

      container.appendChild(playerAnswer);
      container.appendChild(correct);
      container.appendChild(wrong);
      container.appendChild(result);

      finalSection.appendChild(container);
    });

    finalSection.appendChild(winnerBtn);
  }

  // ==========================================
  // VÕITJA KUVAMINE
  // ==========================================

  function showFinalWinner() {
    finalSection.classList.add("hidden");
    showWinner();
  }

  function showWinner() {
    const ranking = Object.entries(scores)
      .map(([name, score]) => ({ name, score }))
      .sort((a, b) => b.score - a.score);
    const maxScore = ranking[0]?.score ?? 0;
    const winners = ranking.filter(player => player.score === maxScore).map(player => player.name);
    gameBoard.style.display = "none";
    scoreDisplay.classList.add("hidden");
    finalSection.classList.add("hidden");
    winnerDisplay.replaceChildren();
    winnerDisplay.className = singleMode() ? "victory-card" : "host-results";
    if (singleMode()) {
      const trophy = document.createElement("div");
      trophy.className = "victory-trophy";
      trophy.textContent = "🏆";
      trophy.setAttribute("aria-hidden", "true");
      winnerDisplay.appendChild(trophy);
    }
    const title = document.createElement("h2");
    title.textContent = singleMode() ? (winners.length > 1 ? "VIIK!" : "VÕITJA!") : "Mäng lõppenud";
    winnerDisplay.appendChild(title);
    const names = document.createElement("p");
    names.className = "victory-name";
    names.textContent = `${winners.join(" & ")} – ${maxScore} €`;
    winnerDisplay.appendChild(names);
    const list = document.createElement("div");
    list.className = "victory-ranking";
    ranking.forEach(player => {
      const row = document.createElement("p");
      row.textContent = `${ranking.findIndex(item => item.score === player.score) + 1}. ${player.name} – ${player.score} €`;
      list.appendChild(row);
    });
    winnerDisplay.appendChild(list);
    const reset = document.createElement("button");
    reset.textContent = "Alusta uut mängu";
    reset.onclick = () => { if (confirm("Kas soovid alustada uut mängu?")) location.reload(); };
    winnerDisplay.appendChild(reset);
    winnerDisplay.style.display = "block";
    if (singleMode()) showConfetti(document.body);

    const publish = async () => {
      try {
        await scoreSync;
        await window.kuldvillakOnline.showFinalStage("final-winner", { winners, maxScore, scores: ranking });
      } catch (error) {
        console.error("Võitja kuvamise viga:", error);
        const retry = document.createElement("button");
        retry.textContent = "Saada lõpptulemused uuesti";
        retry.onclick = async () => {
          retry.remove();
          updateScores();
          await publish();
        };
        winnerDisplay.appendChild(retry);
      }
    };
    publish();
  }

  // ==========================================
  // HELIEFEKTID
  // ==========================================

  function playSound(type) {
    const audio = document.getElementById(`${type}Sound`);

    if (!audio) return;

    try {
      audio.pause();
      audio.currentTime = 0;

      audio.play().catch(error => {
        console.log("Heli esitamine ebaõnnestus:", error);
      });

    } catch (error) {
      console.log("Heli viga:", error);
    }
  }

  console.log("Kuldvillaku JavaScript on edukalt laaditud!");
});
