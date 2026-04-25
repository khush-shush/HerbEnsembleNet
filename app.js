const notebookSummary = {
  projectTitle: "3 Model Stack",
  dataset: "Ayurvedic medicinal plants and leaf segments images",
  classes: 169,
  batchSize: 32,
  epochs: 110,
  split: "70% train / 20% validation / 10% test",
  earlyStopping: "Monitor: val_loss, patience: 5",
  testAccuracies: [
    { name: "MobileNetV2", role: "Base model", accuracy: 0.7452041506767273, color: "#178a80" },
    { name: "DenseNet121", role: "Base model", accuracy: 0.7289719581604004, color: "#dd6b55" },
    { name: "EfficientNet", role: "Base model", accuracy: 0.8568617701530457, color: "#d6a134" },
    { name: "Stacked Meta-Model", role: "Ensemble head", accuracy: 0.7697983384132385, color: "#384b68" }
  ],
  notes: [
    {
      title: "Exact test accuracy values",
      body: "The notebook prints test accuracies for all four models. EfficientNet leads at 0.8569, followed by the stacked meta-model at 0.7698, MobileNetV2 at 0.7452, and DenseNet121 at 0.7290."
    },
    {
      title: "Stacking pipeline used in code",
      body: "Predictions from MobileNetV2, DenseNet121, and EfficientNet are concatenated with NumPy using horizontal stacking before training a dense meta-model with 64 hidden units and a 169-class softmax output."
    },
    {
      title: "Training configuration",
      body: "The base models are compiled with sparse categorical crossentropy, Adam at learning rate 0.001, accuracy, and a custom F1Score metric. Training is configured for up to 110 epochs."
    },
    {
      title: "Validation behavior",
      body: "The early stopping callback monitors val_loss, but the first three base-model training calls do not pass validation_data, so the notebook output warns that val_loss is unavailable during those runs."
    }
  ]
};

const overviewItems = [
  { label: "Dataset classes", value: String(notebookSummary.classes) },
  { label: "Batch size", value: String(notebookSummary.batchSize) },
  { label: "Train / val / test", value: notebookSummary.split },
  { label: "Early stopping", value: notebookSummary.earlyStopping }
];

const sortedByAccuracy = [...notebookSummary.testAccuracies].sort((a, b) => b.accuracy - a.accuracy);
const bestModel = sortedByAccuracy[0];
const mockPredictions = [
  { className: "Aloevera-Aloe barbadensis", confidence: 93, secondary: 71 },
  { className: "Neem-Azadirachta indica", confidence: 91, secondary: 68 },
  { className: "Tulsi-Ocimum tenuiflorum", confidence: 89, secondary: 64 },
  { className: "Mint-Mentha", confidence: 87, secondary: 61 }
];
const API_BASE = window.location.protocol.startsWith("http") ? "" : "http://127.0.0.1:8000";

document.getElementById("best-model-score").textContent = toPercent(bestModel.accuracy);
document.getElementById("best-model-name").textContent = bestModel.name;
document.getElementById("winner-model").textContent = bestModel.name;
document.getElementById("winner-copy").textContent =
  `${bestModel.name} achieved the highest reported test accuracy at ${toPercent(bestModel.accuracy)} in the notebook output.`;

renderOverview();
renderChart();
renderTable();
renderNotes();
wirePlaceholderPredictor();

function renderOverview() {
  const container = document.getElementById("overview-grid");

  overviewItems.forEach((item) => {
    const block = document.createElement("article");
    block.className = "overview-item";
    block.innerHTML = `
      <span>${item.label}</span>
      <strong>${item.value}</strong>
    `;
    container.appendChild(block);
  });
}

function renderChart() {
  const chart = document.getElementById("accuracy-chart");

  notebookSummary.testAccuracies.forEach((model) => {
    const card = document.createElement("article");
    card.className = "bar-card";

    const barHeight = `${Math.max(model.accuracy * 100, 8)}%`;
    const rank = sortedByAccuracy.findIndex((entry) => entry.name === model.name) + 1;

    card.innerHTML = `
      <div class="bar-shell">
        <div class="bar-fill" style="height:${barHeight}; background:${model.color};">
          ${toPercent(model.accuracy)}
        </div>
      </div>
      <div class="bar-label">${model.name}</div>
      <div class="bar-subtitle">${model.role} - Rank ${rank}</div>
    `;

    chart.appendChild(card);
  });
}

function renderTable() {
  const body = document.getElementById("results-table-body");

  sortedByAccuracy.forEach((model, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${model.name}</strong></td>
      <td>${model.role}</td>
      <td>${toPercent(model.accuracy)}</td>
      <td>#${index + 1}</td>
    `;
    body.appendChild(row);
  });
}

function renderNotes() {
  const container = document.getElementById("note-list");

  notebookSummary.notes.forEach((note) => {
    const item = document.createElement("article");
    item.className = "note-item";
    item.innerHTML = `
      <strong>${note.title}</strong>
      <p>${note.body}</p>
    `;
    container.appendChild(item);
  });
}

function wirePlaceholderPredictor() {
  const fileInput = document.getElementById("plant-image");
  const predictBtn = document.getElementById("mock-predict-btn");
  const fileName = document.getElementById("selected-file-name");
  const placeholderClass = document.getElementById("placeholder-class");
  const placeholderConfidence = document.getElementById("placeholder-confidence");
  const placeholderNote = document.getElementById("placeholder-note");
  const primaryBar = document.getElementById("result-bar-1");
  const secondaryBar = document.getElementById("result-bar-2");
  const backendStatus = document.getElementById("backend-status");
  const imagePreview = document.getElementById("image-preview");
  const imagePreviewEmpty = document.getElementById("image-preview-empty");

  fileInput.addEventListener("change", () => {
    const selected = fileInput.files && fileInput.files[0];
    fileName.textContent = selected ? selected.name : "No image selected";

    if (!selected) {
      imagePreview.src = "";
      imagePreview.classList.add("hidden");
      imagePreviewEmpty.classList.remove("hidden");
      return;
    }

    const objectUrl = URL.createObjectURL(selected);
    imagePreview.src = objectUrl;
    imagePreview.classList.remove("hidden");
    imagePreviewEmpty.classList.add("hidden");
  });

  predictBtn.addEventListener("click", async () => {
    const selected = fileInput.files && fileInput.files[0];

    if (!selected) {
      placeholderClass.textContent = "Please select an image first";
      placeholderConfidence.textContent = "Upload a plant image to trigger the placeholder result.";
      placeholderNote.textContent = "No backend model is connected yet, so this button currently drives a mock demo state.";
      backendStatus.textContent = "Backend status: waiting for image";
      primaryBar.style.width = "0%";
      secondaryBar.style.width = "0%";
      return;
    }

    predictBtn.disabled = true;
    predictBtn.textContent = "Running...";

    try {
      const result = await requestPrediction(selected);
      placeholderClass.textContent = result.class_name;
      placeholderConfidence.textContent = `Model confidence: ${result.confidence}%`;
      placeholderNote.textContent = result.note || `Prediction generated for ${selected.name}.`;
      backendStatus.textContent = "Backend status: live API response";
      primaryBar.style.width = `${result.confidence}%`;
      secondaryBar.style.width = `${result.secondary_confidence ?? Math.max(result.confidence - 20, 0)}%`;
      return;
    } catch (error) {
      const mock = pickMockPrediction(selected.name);
      placeholderClass.textContent = mock.className;
      placeholderConfidence.textContent = `Placeholder confidence: ${mock.confidence}%`;
      placeholderNote.textContent = `Demo result generated for ${selected.name}. ${error.message}`;
      backendStatus.textContent = "Backend status: demo fallback";
      primaryBar.style.width = `${mock.confidence}%`;
      secondaryBar.style.width = `${mock.secondary}%`;
    } finally {
      predictBtn.disabled = false;
      predictBtn.textContent = "Get Result";
    }
  });
}

function pickMockPrediction(seedText) {
  const seed = Array.from(seedText).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return mockPredictions[seed % mockPredictions.length];
}

async function requestPrediction(file) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(`${API_BASE}/api/predict`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    let details = "Backend not available yet.";
    try {
      const payload = await response.json();
      details = payload.detail || details;
    } catch (error) {
      // Ignore JSON parse errors and fall back to generic message.
    }
    throw new Error(details);
  }

  const payload = await response.json();
  return {
    class_name: payload.class_name,
    confidence: Math.round((payload.confidence || 0) * 100),
    secondary_confidence: Math.round((payload.secondary_confidence || 0) * 100),
    note: payload.note
  };
}

function toPercent(value) {
  return `${(value * 100).toFixed(2)}%`;
}
