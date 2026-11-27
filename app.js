const STAGES = ["Draft", "Submitted", "Under Review", "Approved", "Settled"];


let policies = JSON.parse(localStorage.getItem("policies")) || [
  { id: 1, name: "Star Health Optima", number: "SH-2026-101", coverage: 500000, expiry: "2027-05-15" }
];

let claims = JSON.parse(localStorage.getItem("claims")) || [
  {
    id: 101,
    policyId: 1,
    title: "Apollo Hospital - Knee Surgery",
    amount: 45000,
    status: "Under Review",
    incidentDate: "2026-11-10",
    submitDate: "2026-11-12",
    remDate: "2026-11-30",
    remNote: "Call TPA for status update",
    notes: "Ref #TPA-9042",
    docs: [
      { name: "Hospital Bills", done: true },
      { name: "Discharge Summary", done: true },
      { name: "Prescription", done: false },
      { name: "ID & Claim Form", done: true }
    ]
  }
];

// Save data to browser and refresh all UI sections
function saveAndRender() {
  localStorage.setItem("policies", JSON.stringify(policies));
  localStorage.setItem("claims", JSON.stringify(claims));
  renderDropdowns();
  renderDashboard();
  renderClaims();
  renderPolicies();
}

// Switch between Dashboard, Claims, and Policies tabs
function showTab(tabId, btn) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  btn.classList.add("active");
}

function addPolicy(e) {
  e.preventDefault();
  policies.push({
    id: Date.now(),
    name: document.getElementById("p-name").value,
    number: document.getElementById("p-number").value,
    coverage: Number(document.getElementById("p-coverage").value),
    expiry: document.getElementById("p-expiry").value
  });
  e.target.reset();
  saveAndRender();
}

function deletePolicy(id) {
  policies = policies.filter(p => p.id !== id);
  saveAndRender();
}

function renderPolicies() {
  const box = document.getElementById("policies-list");
  box.innerHTML = policies.map(p => `
    <div class="card">
      <h3>${p.name}</h3>
      <p>Policy No: <strong>${p.number}</strong></p>
      <p>Coverage: ₹${p.coverage.toLocaleString("en-IN")}</p>
      <p>Expiry: ${p.expiry}</p><br>
      <button class="btn-danger" onclick="deletePolicy(${p.id})">Delete</button>
    </div>
  `).join("") || "<p>No policies added yet.</p>";
}

function renderDropdowns() {
  const formSelect = document.getElementById("c-policy");
  const filterSelect = document.getElementById("filter-policy");
  const oldFilter = filterSelect.value;

  formSelect.innerHTML = policies.map(p => `<option value="${p.id}">${p.name} (${p.number})</option>`).join("");
  filterSelect.innerHTML = `<option value="All">All Policies</option>` +
    policies.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
  filterSelect.value = oldFilter || "All";
}


function addClaim(e) {
  e.preventDefault();
  const docs = Array.from(document.querySelectorAll(".doc-check")).map(cb => ({
    name: cb.value,
    done: cb.checked
  }));

  claims.unshift({
    id: Date.now(),
    policyId: Number(document.getElementById("c-policy").value),
    title: document.getElementById("c-title").value,
    amount: Number(document.getElementById("c-amount").value),
    status: document.getElementById("c-status").value,
    incidentDate: document.getElementById("c-incident").value,
    submitDate: document.getElementById("c-submit").value,
    remDate: document.getElementById("c-rem-date").value,
    remNote: document.getElementById("c-rem-note").value,
    notes: document.getElementById("c-notes").value,
    docs: docs
  });

  e.target.reset();
  saveAndRender();
}

function updateStatus(id, newStatus) {
  const claim = claims.find(c => c.id === id);
  claim.status = newStatus;
  saveAndRender();
}

function toggleDoc(claimId, docIndex) {
  const claim = claims.find(c => c.id === claimId);
  claim.docs[docIndex].done = !claim.docs[docIndex].done;
  saveAndRender();
}

function addDoc(claimId) {
  const input = document.getElementById("new-doc-" + claimId);
  if (!input.value.trim()) return;
  const claim = claims.find(c => c.id === claimId);
  claim.docs.push({ name: input.value.trim(), done: false });
  saveAndRender();
}

function updateNotesAndReminder(claimId) {
  const claim = claims.find(c => c.id === claimId);
  claim.notes = document.getElementById("note-" + claimId).value;
  claim.remDate = document.getElementById("rdate-" + claimId).value;
  claim.remNote = document.getElementById("rnote-" + claimId).value;
  saveAndRender();
  alert("Saved!");
}

function deleteClaim(id) {
  claims = claims.filter(c => c.id !== id);
  saveAndRender();
}

function getTimelineHTML(status) {
  if (status === "Rejected") {
    return `<div class="timeline"><div class="step rejected">Claim Rejected</div></div>`;
  }
  const currentIdx = STAGES.indexOf(status);
  return `<div class="timeline">` + STAGES.map((stage, i) => {
    let cls = i < currentIdx ? "done" : (i === currentIdx ? "current" : "");
    return `<div class="step ${cls}">${stage}</div>`;
  }).join("") + `</div>`;
}

function renderClaims() {
  const search = document.getElementById("search-box").value.toLowerCase();
  const statusFilter = document.getElementById("filter-status").value;
  const policyFilter = document.getElementById("filter-policy").value;

  const filtered = claims.filter(c => {
    const matchText = c.title.toLowerCase().includes(search) || c.notes.toLowerCase().includes(search);
    const matchStatus = statusFilter === "All" || c.status === statusFilter;
    const matchPolicy = policyFilter === "All" || String(c.policyId) === policyFilter;
    return matchText && matchStatus && matchPolicy;
  });

  const box = document.getElementById("claims-list");
  box.innerHTML = filtered.map(c => {
    const policy = policies.find(p => p.id === c.policyId);
    const policyName = policy ? `${policy.name} (${policy.number})` : "Unknown Policy";

    return `
      <div class="card">
        <div class="flex-between">
          <div>
            <h3>${c.title}</h3>
            <small>Policy: ${policyName}</small>
          </div>
          <div>
            <strong>₹${c.amount.toLocaleString("en-IN")}</strong>
            <span class="badge">${c.status}</span>
            <button class="btn-danger" onclick="deleteClaim(${c.id})">Delete</button>
          </div>
        </div>

        <!-- Status Timeline + Stage Selector -->
        ${getTimelineHTML(c.status)}
        <label>Change Status:
          <select style="width:auto" onchange="updateStatus(${c.id}, this.value)">
            ${[...STAGES, "Rejected"].map(s => `<option ${c.status === s ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>

        <hr style="margin:12px 0; border:0; border-top:1px solid #e2e8f0;">

        <div class="two-col">
          <!-- Document Checklist -->
          <div>
            <strong>Document Checklist:</strong>
            ${c.docs.map((d, idx) => `
              <div>
                <label class="${d.done ? "done-text" : ""}">
                  <input type="checkbox" ${d.done ? "checked" : ""} onchange="toggleDoc(${c.id}, ${idx})"> ${d.name}
                </label>
              </div>
            `).join("")}
            <div style="display:flex; gap:5px; margin-top:6px;">
              <input type="text" id="new-doc-${c.id}" placeholder="Add document...">
              <button class="btn" onclick="addDoc(${c.id})">+</button>
            </div>
          </div>

          <!-- Dates, Notes & Reminder -->
          <div>
            <p><strong>Incident:</strong> ${c.incidentDate} | <strong>Submitted:</strong> ${c.submitDate || "Pending"}</p>
            <p style="margin-top:6px;"><strong>Reminder:</strong></p>
            <div style="display:flex; gap:5px; margin-bottom:6px;">
              <input type="date" id="rdate-${c.id}" value="${c.remDate}">
              <input type="text" id="rnote-${c.id}" value="${c.remNote}" placeholder="Reminder note">
            </div>
            <p><strong>Notes:</strong></p>
            <input type="text" id="note-${c.id}" value="${c.notes}" placeholder="Notes...">
            <button class="btn" style="margin-top:6px;" onclick="updateNotesAndReminder(${c.id})">Save Updates</button>
          </div>
        </div>
      </div>
    `;
  }).join("") || "<div class='card'>No matching claims found.</div>";
}


function renderDashboard() {
  const pending = claims.filter(c => ["Draft", "Submitted", "Under Review"].includes(c.status)).length;
  const approved = claims.filter(c => ["Approved", "Settled"].includes(c.status)).length;
  const totalAmt = claims.reduce((sum, c) => sum + c.amount, 0);

  document.getElementById("stat-total").textContent = claims.length;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-approved").textContent = approved;
  document.getElementById("stat-amount").textContent = "₹" + totalAmt.toLocaleString("en-IN");

  const remClaims = claims.filter(c => c.remDate);
  document.getElementById("dash-reminders").innerHTML = remClaims.map(c => `
    <div class="list-row">
      <span><strong>${c.title}</strong> (${c.remNote || "Follow up"})</span>
      <span class="badge">${c.remDate}</span>
    </div>
  `).join("") || "<p>No reminders set.</p>";

  document.getElementById("dash-recent").innerHTML = claims.slice(0, 4).map(c => `
    <div class="list-row">
      <span>${c.title}</span>
      <span class="badge">${c.status}</span>
    </div>
  `).join("") || "<p>No claims yet.</p>";
}


saveAndRender();