let calculatorCount = 0;
let calculatorData = {}; // Store multiplier counts for each calculator

function createCalculatorHTML(id) {
  return `
    <div class="calculator-wrapper" id="calc-wrapper-${id}">
      <div class="container">
        <div class="calculator-title">
          Calculator ${id}
          <button class="remove-calculator" onclick="removeCalculator(${id})" title="Remove Calculator">×</button>
        </div>
        
        <div class="stat-group">
          <label class="stat-label">Damage Type</label>
          <select id="damageType-${id}" onchange="updateDamageTypeLabel(${id})">
            <option value="base">Base Damage</option>
            <option value="psi">PSI Intensity</option>
          </select>
          <label class="stat-label" id="damageLabel-${id}">Base Damage</label>
          <input type="number" id="baseDmg-${id}" value="0" min="0" oninput="calculateDamage(${id})" />
          <label class="checkbox-label">
            <input type="checkbox" id="kukriBuff-${id}" onchange="calculateDamage(${id})" />
            <span id="kukriBuffLabel-${id}">Kukri Buff (+30% Base Damage)</span>
          </label>
        </div>

        <div class="stat-group">
          <label class="stat-label">Fire Rate (shots/second)</label>
          <input type="number" id="fireRate-${id}" value="1" min="0" step="0.1" oninput="calculateDamage(${id})" />
        </div>

        <div class="stat-group">
          <label class="stat-label">Multipliers</label>
          <div id="multipliers-${id}">
            <!-- Multipliers will be added here dynamically -->
          </div>
          <button onclick="addMultiplier(${id})">+ Add Multiplier</button>
        </div>

        <div class="stat-group">
          <label class="stat-label">Presets</label>
          <input type="text" id="presetName-${id}" placeholder="Enter preset name" />
          <div class="preset-buttons">
            <button onclick="savePreset(${id})">Save Preset</button>
            <button onclick="deletePreset(${id})">Delete Selected</button>
          </div>
          <select id="presetSelect-${id}" onchange="loadPreset(${id})">
            <option value="">Select a preset...</option>
          </select>
        </div>

        <button class="green" onclick="calculateDamage(${id})">Calculate</button>

        <div class="output" id="output-${id}" style="display: none">
          <div id="roundResult-${id}"></div>
          <div class="formula" id="formula-${id}"></div>
          <div class="dps-section" id="dpsSection-${id}">
            <div>DPS: <span id="dpsValue-${id}">0</span></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function addCalculator() {
  calculatorCount++;
  calculatorData[calculatorCount] = { multiplierCount: 0 };
  
  const container = document.getElementById('calculatorsContainer');
  container.insertAdjacentHTML('beforeend', createCalculatorHTML(calculatorCount));
  
  // Add initial multiplier and update presets
  addMultiplier(calculatorCount);
  updatePresetSelect(calculatorCount);
  calculateDamage(calculatorCount);
}

function removeCalculator(id) {
  if (Object.keys(calculatorData).length <= 1) {
    alert("You must have at least one calculator.");
    return;
  }
  
  if (confirm(`Are you sure you want to remove Calculator ${id}?`)) {
    document.getElementById(`calc-wrapper-${id}`).remove();
    delete calculatorData[id];
  }
}

function clearAllCalculators() {
  if (confirm("Are you sure you want to remove all calculators?")) {
    document.getElementById('calculatorsContainer').innerHTML = '';
    calculatorData = {};
    calculatorCount = 0;
    addCalculator(); // Add one calculator back
  }
}

function addMultiplier(calcId) {
  if (calculatorData[calcId].multiplierCount >= 10) {
    alert("Maximum 10 multipliers allowed.");
    return;
  }
  calculatorData[calcId].multiplierCount++;
  const count = calculatorData[calcId].multiplierCount;
  const div = document.createElement("div");
  div.className = "multipliers";
  div.innerHTML = `
    <input type="number" id="mult${count}-${calcId}" value="0" min="0" placeholder="%" oninput="calculateDamage(${calcId})">
    <button onclick="this.parentElement.remove(); calculatorData[${calcId}].multiplierCount--; calculateDamage(${calcId})">Remove</button>
  `;
  document.getElementById(`multipliers-${calcId}`).appendChild(div);
  calculateDamage(calcId);
}

function updateDamageTypeLabel(calcId) {
  const damageType = document.getElementById(`damageType-${calcId}`).value;
  const damageLabel = document.getElementById(`damageLabel-${calcId}`);
  const kukriBuffLabel = document.getElementById(`kukriBuffLabel-${calcId}`);
  
  if (damageType === "psi") {
    damageLabel.textContent = "PSI Intensity";
    kukriBuffLabel.textContent = "Kukri Buff (+20% PSI Intensity)";
  } else {
    damageLabel.textContent = "Base Damage";
    kukriBuffLabel.textContent = "Kukri Buff (+30% Base Damage)";
  }
  
  calculateDamage(calcId);
}

function calculateDamage(calcId) {
  const baseDmg =
    parseFloat(document.getElementById(`baseDmg-${calcId}`).value) || 0;
  const fireRate =
    parseFloat(document.getElementById(`fireRate-${calcId}`).value) || 1;
  const damageType = document.getElementById(`damageType-${calcId}`).value;
  const kukriBuff = document.getElementById(`kukriBuff-${calcId}`).checked;

  let damage = baseDmg;
  let formulaParts = [`${baseDmg}`];

  // Apply Kukri Buff if checked
  if (kukriBuff) {
    if (damageType === "psi") {
      damage *= 1.2; // +20% for PSI Intensity
      formulaParts.push("(1 + 20/100)");
    } else {
      damage *= 1.3; // +30% for Base Damage
      formulaParts.push("(1 + 30/100)");
    }
  }

  // Apply each multiplier separately (multiplicatively)
  for (let i = 1; i <= calculatorData[calcId].multiplierCount; i++) {
    const multElement = document.getElementById(`mult${i}-${calcId}`);
    if (multElement) {
      const multVal = parseFloat(multElement.value) || 0;
      if (multVal > 0) {
        damage *= (1 + multVal / 100);
        formulaParts.push(`(1 + ${multVal}/100)`);
      }
    }
  }

  // Calculate DPS
  const dps = damage * fireRate;

  // Generate formula
  let formula = `Damage: ${formulaParts.join(' * ')} = ${Math.round(damage)}\n`;
  formula += `DPS: ${Math.round(damage)} * ${fireRate} = ${Math.round(dps)}`;

  document.getElementById(
    `roundResult-${calcId}`
  ).innerHTML = `<strong>Round Result</strong><br>Damage per Shot: ${Math.round(damage)}`;
  document.getElementById(
    `formula-${calcId}`
  ).innerHTML = `<strong>Formula:</strong><br>${formula}`;
  document.getElementById(`dpsValue-${calcId}`).innerHTML = `${Math.round(dps)}`;
  document.getElementById(`output-${calcId}`).style.display = "block";
}

// Preset management functions
function savePreset(calcId) {
  const presetName = document.getElementById(`presetName-${calcId}`).value.trim();
  if (!presetName) {
    alert("Please enter a preset name.");
    return;
  }

  // Collect current values
  const baseDmg = document.getElementById(`baseDmg-${calcId}`).value;
  const fireRate = document.getElementById(`fireRate-${calcId}`).value;
  const damageType = document.getElementById(`damageType-${calcId}`).value;
  const kukriBuff = document.getElementById(`kukriBuff-${calcId}`).checked;
  
  // Collect all multipliers
  const multipliers = [];
  for (let i = 1; i <= calculatorData[calcId].multiplierCount; i++) {
    const multElement = document.getElementById(`mult${i}-${calcId}`);
    if (multElement) {
      multipliers.push(multElement.value || "0");
    }
  }

  const preset = {
    baseDmg: baseDmg,
    fireRate: fireRate,
    damageType: damageType,
    kukriBuff: kukriBuff,
    multipliers: multipliers,
    multiplierCount: calculatorData[calcId].multiplierCount
  };

  // Get existing presets from localStorage
  let presets = JSON.parse(localStorage.getItem("damageCalculatorPresets")) || {};
  
  // Add/update the preset
  presets[presetName] = preset;
  
  // Save back to localStorage
  localStorage.setItem("damageCalculatorPresets", JSON.stringify(presets));
  
  // Update all preset selects
  updateAllPresetSelects();
  
  // Clear the input and show success
  document.getElementById(`presetName-${calcId}`).value = "";
  alert(`Preset "${presetName}" saved successfully!`);
}

function loadPreset(calcId) {
  const presetName = document.getElementById(`presetSelect-${calcId}`).value;
  if (!presetName) return;

  // Get presets from localStorage
  const presets = JSON.parse(localStorage.getItem("damageCalculatorPresets")) || {};
  const preset = presets[presetName];
  
  if (!preset) {
    alert("Preset not found!");
    return;
  }

  // Load base values
  document.getElementById(`baseDmg-${calcId}`).value = preset.baseDmg || "0";
  document.getElementById(`fireRate-${calcId}`).value = preset.fireRate || "1";
  
  // Load damage type and Kukri Buff (with defaults for older presets)
  document.getElementById(`damageType-${calcId}`).value = preset.damageType || "base";
  document.getElementById(`kukriBuff-${calcId}`).checked = preset.kukriBuff || false;
  
  // Update the damage type label
  updateDamageTypeLabel(calcId);

  // Clear existing multipliers
  document.getElementById(`multipliers-${calcId}`).innerHTML = "";
  calculatorData[calcId].multiplierCount = 0;

  // Recreate multipliers
  if (preset.multipliers && preset.multipliers.length > 0) {
    preset.multipliers.forEach((value) => {
      addMultiplier(calcId);
      document.getElementById(`mult${calculatorData[calcId].multiplierCount}-${calcId}`).value = value;
    });
  } else {
    // Add at least one multiplier if none exist
    addMultiplier(calcId);
  }

  // Recalculate
  calculateDamage(calcId);
}

function deletePreset(calcId) {
  const presetName = document.getElementById(`presetSelect-${calcId}`).value;
  if (!presetName) {
    alert("Please select a preset to delete.");
    return;
  }

  if (!confirm(`Are you sure you want to delete the preset "${presetName}"?`)) {
    return;
  }

  // Get existing presets from localStorage
  let presets = JSON.parse(localStorage.getItem("damageCalculatorPresets")) || {};
  
  // Delete the preset
  delete presets[presetName];
  
  // Save back to localStorage
  localStorage.setItem("damageCalculatorPresets", JSON.stringify(presets));
  
  // Update all preset selects
  updateAllPresetSelects();
  
  alert(`Preset "${presetName}" deleted successfully!`);
}

function updatePresetSelect(calcId) {
  const presets = JSON.parse(localStorage.getItem("damageCalculatorPresets")) || {};
  const select = document.getElementById(`presetSelect-${calcId}`);
  
  if (!select) return; // Calculator might not exist yet
  
  // Clear existing options except the first one
  select.innerHTML = '<option value="">Select a preset...</option>';
  
  // Add preset options
  Object.keys(presets).sort().forEach(presetName => {
    const option = document.createElement("option");
    option.value = presetName;
    option.textContent = presetName;
    select.appendChild(option);
  });
}

function updateAllPresetSelects() {
  Object.keys(calculatorData).forEach(calcId => {
    updatePresetSelect(calcId);
  });
}

// Initialize with one calculator when the page loads
document.addEventListener('DOMContentLoaded', function() {
  addCalculator();
});