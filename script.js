const storageKeys = {
  memos: "summerStudyPlannerMemos",
  codes: "summerStudyPlannerCodes",
  images: "summerStudyPlannerImages"
};

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const resetTimerBtn = document.getElementById("resetTimerBtn");
const studyMinutesInput = document.getElementById("studyMinutes");
const shortBreakMinutesInput = document.getElementById("shortBreakMinutes");
const longBreakMinutesInput = document.getElementById("longBreakMinutes");
const pomodoroCountEl = document.getElementById("pomodoroCount");
const modeButtons = document.querySelectorAll(".mode-btn");

let timerMode = "pomodoro";
let timerType = "study";
let totalSeconds = Number(studyMinutesInput.value) * 60;
let remainingSeconds = totalSeconds;
let timerInterval = null;
let completedPomodoros = 0;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainSeconds = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainSeconds}`;
}

function updateTimerDisplay() {
  timerDisplay.textContent = formatTime(remainingSeconds);
  pomodoroCountEl.textContent = completedPomodoros;
}

function getCurrentInputMinutes() {
  if (timerMode === "custom") {
    return Math.max(1, Number(studyMinutesInput.value) || 1);
  }

  if (timerType === "study") {
    return Math.max(1, Number(studyMinutesInput.value) || 25);
  }

  if (timerType === "longBreak") {
    return Math.max(1, Number(longBreakMinutesInput.value) || 15);
  }

  return Math.max(1, Number(shortBreakMinutesInput.value) || 5);
}

function resetTimerByType() {
  totalSeconds = getCurrentInputMinutes() * 60;
  remainingSeconds = totalSeconds;
  updateTimerDisplay();
}

function setTimerStatus() {
  if (timerMode === "custom") {
    timerStatus.textContent = "일반 타이머 모드입니다.";
    return;
  }

  if (timerType === "study") {
    timerStatus.textContent = "공부 시간입니다. 집중해 볼까요?";
  } else if (timerType === "shortBreak") {
    timerStatus.textContent = "짧은 휴식 시간입니다. 물 한 잔 마셔요!";
  } else {
    timerStatus.textContent = "긴 휴식 시간입니다. 해변 산책처럼 여유롭게 쉬어 보세요.";
  }
}

function startTimer() {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      updateTimerDisplay();
      return;
    }

    clearInterval(timerInterval);
    timerInterval = null;
    handleTimerFinished();
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  if (timerMode === "pomodoro") {
    timerType = "study";
  }
  resetTimerByType();
  setTimerStatus();
}

function handleTimerFinished() {
  if (timerMode === "custom") {
    timerStatus.textContent = "타이머가 종료되었습니다!";
    remainingSeconds = 0;
    updateTimerDisplay();
    return;
  }

  if (timerType === "study") {
    completedPomodoros += 1;
    timerType = completedPomodoros % 4 === 0 ? "longBreak" : "shortBreak";
  } else {
    timerType = "study";
  }

  resetTimerByType();
  setTimerStatus();
  startTimer();
}

startTimerBtn.addEventListener("click", startTimer);
pauseTimerBtn.addEventListener("click", pauseTimer);
resetTimerBtn.addEventListener("click", resetTimer);

[studyMinutesInput, shortBreakMinutesInput, longBreakMinutesInput].forEach((input) => {
  input.addEventListener("change", () => {
    if (!timerInterval) {
      resetTimerByType();
      setTimerStatus();
    }
  });
});

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    modeButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    timerMode = button.dataset.mode;
    completedPomodoros = 0;
    timerType = "study";
    resetTimer();
  });
});

const memoTitle = document.getElementById("memoTitle");
const memoContent = document.getElementById("memoContent");
const saveMemoBtn = document.getElementById("saveMemoBtn");
const clearMemoBtn = document.getElementById("clearMemoBtn");
const markdownPreview = document.getElementById("markdownPreview");
const memoList = document.getElementById("memoList");

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (error) {
    console.error("데이터를 불러오지 못했습니다.", error);
    return [];
  }
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderMarkdown(markdown) {
  let html = escapeHtml(markdown);

  html = html
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/`(.*?)`/gim, "<code>$1</code>")
    .replace(/^- (.*$)/gim, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/gims, "<ul>$1</ul>")
    .replace(/\n/g, "<br />");

  return html;
}

function updateMarkdownPreview() {
  const content = memoContent.value.trim();
  if (!content) {
    markdownPreview.classList.add("empty-preview");
    markdownPreview.textContent = "작성한 내용이 여기에 표시됩니다.";
    return;
  }

  markdownPreview.classList.remove("empty-preview");
  markdownPreview.innerHTML = renderMarkdown(content);
}

function renderMemos() {
  const memos = loadData(storageKeys.memos);
  memoList.innerHTML = "";

  if (memos.length === 0) {
    memoList.innerHTML = '<p class="empty-preview">아직 저장된 메모가 없습니다.</p>';
    return;
  }

  memos.forEach((memo) => {
    const item = document.createElement("article");
    item.className = "saved-item";
    item.innerHTML = `
      <div class="saved-item-header">
        <div>
          <h4>${escapeHtml(memo.title)}</h4>
          <small>${memo.createdAt}</small>
        </div>
        <button class="delete-btn" data-id="${memo.id}">삭제</button>
      </div>
      <div>${renderMarkdown(memo.content)}</div>
    `;
    memoList.appendChild(item);
  });

  memoList.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const filtered = memos.filter((memo) => memo.id !== button.dataset.id);
      saveData(storageKeys.memos, filtered);
      renderMemos();
    });
  });
}

function saveMemo() {
  const title = memoTitle.value.trim();
  const content = memoContent.value.trim();

  if (!title || !content) {
    alert("메모 제목과 내용을 모두 입력해 주세요.");
    return;
  }

  const memos = loadData(storageKeys.memos);
  memos.unshift({
    id: crypto.randomUUID(),
    title,
    content,
    createdAt: new Date().toLocaleString("ko-KR")
  });

  saveData(storageKeys.memos, memos);
  memoTitle.value = "";
  memoContent.value = "";
  updateMarkdownPreview();
  renderMemos();
}

memoContent.addEventListener("input", updateMarkdownPreview);
saveMemoBtn.addEventListener("click", saveMemo);
clearMemoBtn.addEventListener("click", () => {
  memoTitle.value = "";
  memoContent.value = "";
  updateMarkdownPreview();
});

const codeTitle = document.getElementById("codeTitle");
const codeLanguage = document.getElementById("codeLanguage");
const codeContent = document.getElementById("codeContent");
const saveCodeBtn = document.getElementById("saveCodeBtn");
const clearCodeBtn = document.getElementById("clearCodeBtn");
const codeList = document.getElementById("codeList");

function renderCodes() {
  const codes = loadData(storageKeys.codes);
  codeList.innerHTML = "";

  if (codes.length === 0) {
    codeList.innerHTML = '<p class="empty-preview">아직 저장된 코드가 없습니다.</p>';
    return;
  }

  codes.forEach((code) => {
    const item = document.createElement("article");
    item.className = "saved-item";
    item.innerHTML = `
      <div class="saved-item-header">
        <div>
          <h4>${escapeHtml(code.title)}</h4>
          <small>${escapeHtml(code.language)} · ${code.createdAt}</small>
        </div>
        <div class="button-row">
          <button class="copy-btn" data-id="${code.id}">복사</button>
          <button class="delete-btn" data-id="${code.id}">삭제</button>
        </div>
      </div>
      <pre><code>${escapeHtml(code.content)}</code></pre>
    `;
    codeList.appendChild(item);
  });

  codeList.querySelectorAll(".copy-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      const selectedCode = codes.find((code) => code.id === button.dataset.id);
      await navigator.clipboard.writeText(selectedCode.content);
      alert("코드가 복사되었습니다.");
    });
  });

  codeList.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const filtered = codes.filter((code) => code.id !== button.dataset.id);
      saveData(storageKeys.codes, filtered);
      renderCodes();
    });
  });
}

function saveCode() {
  const title = codeTitle.value.trim();
  const language = codeLanguage.value;
  const content = codeContent.value.trim();

  if (!title || !content) {
    alert("코드 제목과 내용을 모두 입력해 주세요.");
    return;
  }

  const codes = loadData(storageKeys.codes);
  codes.unshift({
    id: crypto.randomUUID(),
    title,
    language,
    content,
    createdAt: new Date().toLocaleString("ko-KR")
  });

  saveData(storageKeys.codes, codes);
  codeTitle.value = "";
  codeContent.value = "";
  renderCodes();
}

saveCodeBtn.addEventListener("click", saveCode);
clearCodeBtn.addEventListener("click", () => {
  codeTitle.value = "";
  codeContent.value = "";
});

const imageTitle = document.getElementById("imageTitle");
const imageInput = document.getElementById("imageInput");
const imagePreview = document.getElementById("imagePreview");
const saveImageBtn = document.getElementById("saveImageBtn");
const clearImageBtn = document.getElementById("clearImageBtn");
const galleryList = document.getElementById("galleryList");

let selectedImageData = "";

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    selectedImageData = event.target.result;
    imagePreview.src = selectedImageData;
    imagePreview.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

function clearImageForm() {
  imageTitle.value = "";
  imageInput.value = "";
  selectedImageData = "";
  imagePreview.src = "";
  imagePreview.classList.add("hidden");
}

function renderGallery() {
  const images = loadData(storageKeys.images);
  galleryList.innerHTML = "";

  if (images.length === 0) {
    galleryList.innerHTML = '<p class="empty-preview">아직 등록된 이미지가 없습니다.</p>';
    return;
  }

  images.forEach((image) => {
    const item = document.createElement("article");
    item.className = "gallery-item";
    item.innerHTML = `
      <img src="${image.data}" alt="${escapeHtml(image.title)}" />
      <div class="gallery-item-body">
        <h4>${escapeHtml(image.title)}</h4>
        <button class="delete-btn" data-id="${image.id}">삭제</button>
      </div>
    `;
    galleryList.appendChild(item);
  });

  galleryList.querySelectorAll(".delete-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const filtered = images.filter((image) => image.id !== button.dataset.id);
      saveData(storageKeys.images, filtered);
      renderGallery();
    });
  });
}

function saveImage() {
  const title = imageTitle.value.trim();

  if (!title || !selectedImageData) {
    alert("이미지 제목과 이미지 파일을 모두 선택해 주세요.");
    return;
  }

  const images = loadData(storageKeys.images);
  images.unshift({
    id: crypto.randomUUID(),
    title,
    data: selectedImageData,
    createdAt: new Date().toLocaleString("ko-KR")
  });

  try {
    saveData(storageKeys.images, images);
    clearImageForm();
    renderGallery();
  } catch (error) {
    alert("이미지 저장 용량이 부족할 수 있습니다. 더 작은 이미지를 사용해 주세요.");
    console.error(error);
  }
}

saveImageBtn.addEventListener("click", saveImage);
clearImageBtn.addEventListener("click", clearImageForm);

updateTimerDisplay();
setTimerStatus();
updateMarkdownPreview();
renderMemos();
renderCodes();
renderGallery();
