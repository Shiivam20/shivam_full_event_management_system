// ==================== RUNGTA UNIVERSITY SAMPLE DATA ====================
const DEFAULT_EVENTS = [
  {
    id: "RU-101",
    title: "AWS BuildSprint Hackathon",
    category: "Tech",
    club: "AWS Student Builder Group (AWS SBG)",
    date: "2026-12-12",
    time: "11:00 AM - 4:00 PM",
    venue: "Innovation Lab, Rungta Campus, Kohka",
    capacity: 50,
    description:
      "Hands-on mini hackathon exclusively for 1st-year students at Rungta International Skills University. Build a working application, push to GitHub, deploy on Vercel, and pitch to judges.",
    updates: [
      {
        text: "Final submission requires GitHub repository URL and live Vercel link before 1:45 PM.",
        time: "11:45 AM",
      },
    ],
  },
  {
    id: "RU-102",
    title: "Python & Data Analytics Workshop",
    category: "Workshop",
    club: "Department of B.Tech CSE Core",
    date: "2026-12-18",
    time: "2:00 PM - 5:00 PM",
    venue: "CSE Computer Lab 2, Block A",
    capacity: 60,
    description:
      "Practical session covering Python OOP, Pandas data analysis, and GitHub portfolio setup for first-year engineering students.",
    updates: [
      {
        text: "Bring your laptop with VS Code and Python 3.11+ installed.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "RU-103",
    title: "Vyom — Annual Cultural & Tech Fest",
    category: "Cultural",
    club: "Rungta Student Council",
    date: "2026-12-24",
    time: "5:00 PM - 9:30 PM",
    venue: "Central Auditorium, Rungta Campus",
    capacity: 300,
    description:
      "Rungta University's flagship cultural evening featuring solo and group dance competitions, live band performances, and talent showcases.",
    updates: [],
  },
  {
    id: "RU-104",
    title: "Inter-Departmental Cricket Cup",
    category: "Sports",
    club: "Rungta Sports Committee",
    date: "2026-12-28",
    time: "9:00 AM - 4:00 PM",
    venue: "Rungta Main Sports Ground",
    capacity: 80,
    description:
      "Knockout T10 cricket tournament across B.Tech, MBA, Pharmacy, and Diploma departments. Register individually or with your department squad.",
    updates: [],
  },
];

const DEFAULT_REGISTRATIONS = [
  {
    ticketId: "RU-84921",
    eventId: "RU-101",
    name: "Aarav Sharma",
    email: "aarav.sharma@rungta.ac.in",
    rollNo: "RU-26-00612",
    dept: "B.Tech CSE",
    checkedIn: true,
    registeredAt: "2026-12-12 11:10 AM",
  },
  {
    ticketId: "RU-53104",
    eventId: "RU-102",
    name: "Priya Verma",
    email: "priya.verma@rungta.ac.in",
    rollNo: "RU-26-00589",
    dept: "B.Tech CSE",
    checkedIn: false,
    registeredAt: "2026-12-12 11:25 AM",
  },
];

// ==================== STATE & STORAGE ====================
let events = JSON.parse(localStorage.getItem("ru_events_v1")) || structuredClone(DEFAULT_EVENTS);
let registrations = JSON.parse(localStorage.getItem("ru_regs_v1")) || structuredClone(DEFAULT_REGISTRATIONS);

function saveState() {
  localStorage.setItem("ru_events_v1", JSON.stringify(events));
  localStorage.setItem("ru_regs_v1", JSON.stringify(registrations));
}

function resetDemoData() {
  if (!confirm("Reset all Rungta campus events and registrations to default demo data?")) return;
  events = structuredClone(DEFAULT_EVENTS);
  registrations = structuredClone(DEFAULT_REGISTRATIONS);
  saveState();
  renderAll();
  showToast("Campus demo data restored!");
}

// ==================== HELPERS ====================
function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getEventRegCount(eventId) {
  return registrations.filter((r) => r.eventId === eventId).length;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

// ==================== NAVIGATION & TABS ====================
function switchRole(role) {
  document.getElementById("btn-role-participant").classList.toggle("active", role === "participant");
  document.getElementById("btn-role-admin").classList.toggle("active", role === "admin");
  document.getElementById("view-participant").classList.toggle("active", role === "participant");
  document.getElementById("view-admin").classList.toggle("active", role === "admin");
  renderAll();
}

function switchParticipantTab(tab) {
  document.getElementById("ptab-explore").classList.toggle("active", tab === "explore");
  document.getElementById("ptab-my-regs").classList.toggle("active", tab === "my-regs");
  document.getElementById("panel-explore").classList.toggle("active", tab === "explore");
  document.getElementById("panel-my-regs").classList.toggle("active", tab === "my-regs");
  if (tab === "my-regs") renderMyRegistrations();
}

function switchAdminTab(tab) {
  ["events", "create", "participants"].forEach((t) => {
    document.getElementById(`atab-${t}`).classList.toggle("active", tab === t);
    document.getElementById(`panel-admin-${t}`).classList.toggle("active", tab === t);
  });
  if (tab === "participants") renderAdminParticipants();
}

// ==================== PARTICIPANT SIDE ====================
function renderParticipantEvents() {
  const query = document.getElementById("search-input").value.trim().toLowerCase();
  const cat = document.getElementById("category-filter").value;
  const grid = document.getElementById("events-grid");

  const filtered = events.filter((ev) => {
    const matchesCat = cat === "All" || ev.category === cat;
    const matchesQuery =
      ev.title.toLowerCase().includes(query) ||
      (ev.club || "").toLowerCase().includes(query) ||
      ev.venue.toLowerCase().includes(query) ||
      ev.description.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">No matching campus events found. Try another keyword or category.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((ev) => {
      const count = getEventRegCount(ev.id);
      const seatsLeft = Math.max(0, ev.capacity - count);
      const isFull = seatsLeft === 0 || ev.closed;
      const pct = Math.min(100, Math.round((count / ev.capacity) * 100));

      return `
        <article class="card">
          <div class="card-header">
            <span class="badge">${escapeHtml(ev.category)}</span>
            <span class="badge ${isFull ? "badge-soldout" : "badge-success"}">
              ${isFull ? "Seats Full" : `${seatsLeft} seats left`}
            </span>
          </div>
          <div>
            <div class="club-tag">${escapeHtml(ev.club || "Rungta University")}</div>
            <h3>${escapeHtml(ev.title)}</h3>
          </div>
          <ul class="meta-list">
            <li>📅 ${escapeHtml(ev.date)} &bull; ${escapeHtml(ev.time)}</li>
            <li>📍 ${escapeHtml(ev.venue)}</li>
          </ul>
          <p class="muted">${escapeHtml(ev.description.slice(0, 95))}${ev.description.length > 95 ? "..." : ""}</p>
          <div class="progress-bar">
            <div class="progress-fill ${isFull ? "full" : ""}" style="width: ${pct}%"></div>
          </div>
          <div class="card-footer">
            <span class="muted">${count}/${ev.capacity} registered</span>
            <button class="btn-primary btn-sm" onclick="openEventModal('${ev.id}')">
              ${isFull ? "View Details" : "Details & Register"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function openEventModal(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;

  const count = getEventRegCount(ev.id);
  const seatsLeft = Math.max(0, ev.capacity - count);
  const isFull = seatsLeft === 0 || ev.closed;

  const updatesHtml =
    ev.updates && ev.updates.length
      ? ev.updates
          .map(
            (u) => `
          <div class="update-item" style="margin-bottom:0.5rem;">
            <div>${escapeHtml(u.text)}</div>
            <small class="muted">Notice posted: ${escapeHtml(u.time)}</small>
          </div>`
          )
          .join("")
      : `<p class="muted">No notices posted for this event yet.</p>`;

  document.getElementById("modal-content").innerHTML = `
    <span class="badge">${escapeHtml(ev.category)}</span>
    <div class="club-tag" style="margin-top:0.4rem;">${escapeHtml(ev.club || "Rungta University")}</div>
    <h2 style="margin: 0.2rem 0 0.6rem; color: var(--navy);">${escapeHtml(ev.title)}</h2>
    <ul class="meta-list" style="margin-bottom: 1rem;">
      <li>📅 <strong>Date &amp; Time:</strong> ${escapeHtml(ev.date)} | ${escapeHtml(ev.time)}</li>
      <li>📍 <strong>Campus Venue:</strong> ${escapeHtml(ev.venue)}</li>
      <li>🎟️ <strong>Seat Availability:</strong> ${seatsLeft} of ${ev.capacity} remaining</li>
    </ul>
    <p style="margin-bottom: 1rem;">${escapeHtml(ev.description)}</p>

    <h4 style="margin-bottom: 0.5rem; color: var(--navy);">Official Notices</h4>
    <div style="margin-bottom: 1.25rem;">${updatesHtml}</div>

    <hr style="border: 0; border-top: 1px solid var(--border); margin: 1rem 0;" />

    ${
      isFull
        ? `<div class="empty-state">Registrations are closed — this event has reached maximum capacity.</div>`
        : `
      <h4 style="margin-bottom: 0.75rem; color: var(--navy);">Student Registration</h4>
      <form onsubmit="handleRegistration(event, '${ev.id}')">
        <div class="form-grid">
          <div class="form-group">
            <label>Full Name *</label>
            <input type="text" id="reg-name" class="input" required placeholder="Enter your full name" />
          </div>
          <div class="form-group">
            <label>Department / School *</label>
            <select id="reg-dept" class="input" required>
              <option value="B.Tech CSE">B.Tech CSE</option>
              <option value="B.Tech IT / AI">B.Tech IT / AI</option>
              <option value="B.Tech Core (ME/CE/EE)">B.Tech Core (ME/CE/EE)</option>
              <option value="MBA / BBA">MBA / BBA</option>
              <option value="Pharmacy">Pharmacy</option>
              <option value="Diploma / Other">Diploma / Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Email Address *</label>
            <input type="email" id="reg-email" class="input" required placeholder="student@rungta.ac.in" />
          </div>
          <div class="form-group">
            <label>Student Ref / Roll No *</label>
            <input type="text" id="reg-roll" class="input" required placeholder="e.g. RU-26-00645" />
          </div>
        </div>
        <button type="submit" class="btn-primary full-width">Confirm Registration &amp; Generate QR Pass</button>
      </form>
    `
    }
  `;

  document.getElementById("event-modal").classList.remove("hidden");
}

function handleRegistration(e, eventId) {
  e.preventDefault();
  const ev = events.find((item) => item.id === eventId);
  if (!ev) return;

  const name = document.getElementById("reg-name").value.trim();
  const dept = document.getElementById("reg-dept").value;
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const rollNo = document.getElementById("reg-roll").value.trim();

  if (getEventRegCount(eventId) >= ev.capacity) {
    showToast("Sorry, this event just reached full capacity!");
    return;
  }

  const duplicate = registrations.find((r) => r.eventId === eventId && r.email === email);
  if (duplicate) {
    showToast("You are already registered! Opening your QR pass...");
    closeModal("event-modal");
    openPassModal(duplicate.ticketId);
    return;
  }

  const newReg = {
    ticketId: "RU-" + Math.floor(10000 + Math.random() * 90000),
    eventId,
    name,
    dept,
    email,
    rollNo,
    checkedIn: false,
    registeredAt: new Date().toLocaleString(),
  };

  registrations.unshift(newReg);
  saveState();
  closeModal("event-modal");
  renderAll();
  openPassModal(newReg.ticketId);
  showToast("Registration confirmed!");
}

function openPassModal(ticketId) {
  const reg = registrations.find((r) => r.ticketId === ticketId);
  if (!reg) return;
  const ev = events.find((e) => e.id === reg.eventId);

  const qrPayload = encodeURIComponent(
    `RungtaEventHub|${reg.ticketId}|${reg.name}|${reg.rollNo}|${ev ? ev.title : reg.eventId}`
  );
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${qrPayload}`;

  document.getElementById("pass-content").innerHTML = `
    <h3 style="text-align:center; color: var(--navy);">Rungta University Entry Pass</h3>
    <div class="pass-card">
      <div class="badge">${ev ? escapeHtml(ev.category) : "Campus Event"}</div>
      <h3 style="margin-top:0.4rem; color: var(--navy);">${ev ? escapeHtml(ev.title) : "Event"}</h3>
      <p class="muted">${ev ? `${escapeHtml(ev.date)} &bull; ${escapeHtml(ev.venue)}` : ""}</p>
      <div class="pass-qr">
        <img src="${qrUrl}" alt="QR Pass for ${escapeHtml(reg.ticketId)}" width="160" height="160" />
      </div>
      <div class="pass-id">${escapeHtml(reg.ticketId)}</div>
      <p style="margin-top:0.45rem;"><strong>${escapeHtml(reg.name)}</strong></p>
      <p class="muted">${escapeHtml(reg.rollNo)} &bull; ${escapeHtml(reg.dept || "Student")}</p>
      <p class="muted">${escapeHtml(reg.email)}</p>
      <div style="margin-top:0.75rem;">
        <span class="badge ${reg.checkedIn ? "badge-success" : "badge-warn"}">
          ${reg.checkedIn ? "Checked In at Venue" : "Confirmed — Show QR at Entry"}
        </span>
      </div>
    </div>
    <button class="btn-secondary full-width" style="margin-top:1rem;" onclick="window.print()">
      Print / Save Pass as PDF
    </button>
  `;

  document.getElementById("pass-modal").classList.remove("hidden");
}

function renderMyRegistrations() {
  const filterText = document.getElementById("reg-lookup-email").value.trim().toLowerCase();
  const listEl = document.getElementById("my-regs-list");
  const updatesEl = document.getElementById("global-updates-feed");

  const filteredRegs = filterText
    ? registrations.filter(
        (r) =>
          r.email.toLowerCase().includes(filterText) ||
          r.rollNo.toLowerCase().includes(filterText) ||
          r.name.toLowerCase().includes(filterText)
      )
    : registrations;

  if (filteredRegs.length === 0) {
    listEl.innerHTML = `<div class="empty-state">No registrations found. Explore campus events to register!</div>`;
  } else {
    listEl.innerHTML = filteredRegs
      .map((r) => {
        const ev = events.find((e) => e.id === r.eventId);
        return `
          <div class="card">
            <div class="card-header">
              <span class="pass-id">${escapeHtml(r.ticketId)}</span>
              <span class="badge ${r.checkedIn ? "badge-success" : "badge-warn"}">
                ${r.checkedIn ? "Checked In" : "Registered"}
              </span>
            </div>
            <h4>${ev ? escapeHtml(ev.title) : "Event"}</h4>
            <p class="muted">${escapeHtml(r.name)} (${escapeHtml(r.rollNo)} • ${escapeHtml(r.dept || "")})</p>
            <p class="muted">${ev ? `📅 ${escapeHtml(ev.date)} &bull; 📍 ${escapeHtml(ev.venue)}` : ""}</p>
            <div class="row-actions" style="margin-top:0.4rem;">
              <button class="btn-primary btn-sm" onclick="openPassModal('${r.ticketId}')">View QR Pass</button>
              <button class="btn-danger btn-sm" onclick="deleteRegistration('${r.ticketId}')">Cancel</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const allUpdates = [];
  events.forEach((ev) => {
    (ev.updates || []).forEach((u) => {
      allUpdates.push({ eventTitle: ev.title, club: ev.club, text: u.text, time: u.time });
    });
  });

  if (allUpdates.length === 0) {
    updatesEl.innerHTML = `<div class="empty-state">No official notices posted yet.</div>`;
  } else {
    updatesEl.innerHTML = allUpdates
      .map(
        (u) => `
      <div class="update-item">
        <strong style="color: var(--navy);">${escapeHtml(u.eventTitle)}</strong>
        <p style="margin:0.25rem 0;">${escapeHtml(u.text)}</p>
        <small class="muted">${escapeHtml(u.club || "Organiser")} • ${escapeHtml(u.time)}</small>
      </div>`
      )
      .join("");
  }
}

// ==================== ORGANISER / ADMIN SIDE ====================
function renderAdminStats() {
  const totalCapacity = events.reduce((sum, ev) => sum + Number(ev.capacity), 0);
  const totalRegs = registrations.length;
  const checkedIn = registrations.filter((r) => r.checkedIn).length;

  document.getElementById("stat-events").textContent = events.length;
  document.getElementById("stat-regs").textContent = totalRegs;
  document.getElementById("stat-checkins").textContent = checkedIn;
  document.getElementById("stat-seats").textContent = Math.max(0, totalCapacity - totalRegs);
}

function renderAdminEvents() {
  const list = document.getElementById("admin-events-list");
  if (events.length === 0) {
    list.innerHTML = `<div class="empty-state">No campus events yet. Click "+ Publish New Event" to create one.</div>`;
    return;
  }

  list.innerHTML = events
    .map((ev) => {
      const count = getEventRegCount(ev.id);
      return `
        <div class="admin-event-row">
          <div>
            <span class="badge">${escapeHtml(ev.category)}</span>
            ${ev.closed ? `<span class="badge badge-soldout">Paused</span>` : `<span class="badge badge-success">Open</span>`}
            <span class="club-tag" style="margin-left:0.5rem;">${escapeHtml(ev.club || "")}</span>
            <h3 style="margin:0.3rem 0; color: var(--navy);">${escapeHtml(ev.title)}</h3>
            <p class="muted">📅 ${escapeHtml(ev.date)} | ${escapeHtml(ev.time)} &bull; 📍 ${escapeHtml(ev.venue)}</p>
            <p class="muted">Registrations: <strong>${count} / ${ev.capacity}</strong> &bull; Notices: ${(ev.updates || []).length}</p>
          </div>
          <div class="row-actions">
            <button class="btn-secondary btn-sm" onclick="copyWhatsAppInvite('${ev.id}')">Copy Invite</button>
            <button class="btn-secondary btn-sm" onclick="duplicateEvent('${ev.id}')">Duplicate</button>
            <button class="btn-secondary btn-sm" onclick="toggleEventClosed('${ev.id}')">
              ${ev.closed ? "Reopen" : "Pause"}
            </button>
            <button class="btn-secondary btn-sm" onclick="openAnnounceModal('${ev.id}')">Post Notice</button>
            <button class="btn-secondary btn-sm" onclick="startEditEvent('${ev.id}')">Edit</button>
            <button class="btn-danger btn-sm" onclick="deleteEvent('${ev.id}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function handleEventSubmit(e) {
  e.preventDefault();
  const editId = document.getElementById("edit-event-id").value;
  const payload = {
    title: document.getElementById("ev-title").value.trim(),
    category: document.getElementById("ev-category").value,
    club: document.getElementById("ev-club").value.trim(),
    date: document.getElementById("ev-date").value,
    time: document.getElementById("ev-time").value.trim(),
    venue: document.getElementById("ev-venue").value.trim(),
    capacity: Number(document.getElementById("ev-capacity").value),
    description: document.getElementById("ev-desc").value.trim(),
  };

  if (editId) {
    const idx = events.findIndex((ev) => ev.id === editId);
    if (idx !== -1) {
      events[idx] = { ...events[idx], ...payload };
      showToast("Campus event updated!");
    }
  } else {
    events.unshift({
      id: "RU-" + Math.floor(100 + Math.random() * 900),
      ...payload,
      updates: [],
    });
    showToast("New campus event published!");
  }

  saveState();
  cancelEditEvent();
  renderAll();
  switchAdminTab("events");
}

function startEditEvent(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;

  document.getElementById("edit-event-id").value = ev.id;
  document.getElementById("ev-title").value = ev.title;
  document.getElementById("ev-category").value = ev.category;
  document.getElementById("ev-club").value = ev.club || "";
  document.getElementById("ev-date").value = ev.date;
  document.getElementById("ev-time").value = ev.time;
  document.getElementById("ev-venue").value = ev.venue;
  document.getElementById("ev-capacity").value = ev.capacity;
  document.getElementById("ev-desc").value = ev.description;

  document.getElementById("form-title-heading").textContent = "Edit Campus Event";
  document.getElementById("btn-cancel-edit").classList.remove("hidden");
  switchAdminTab("create");
}

function cancelEditEvent() {
  document.getElementById("event-form").reset();
  document.getElementById("edit-event-id").value = "";
  document.getElementById("form-title-heading").textContent = "Publish New Campus Event";
  document.getElementById("btn-cancel-edit").classList.add("hidden");
}

function deleteEvent(eventId) {
  if (!confirm("Delete this event and all its student registrations?")) return;
  events = events.filter((e) => e.id !== eventId);
  registrations = registrations.filter((r) => r.eventId !== eventId);
  saveState();
  renderAll();
  showToast("Event deleted.");
}

// ==================== ANNOUNCEMENTS ====================
function openAnnounceModal(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;
  document.getElementById("announce-event-id").value = ev.id;
  document.getElementById("announce-event-name").textContent = `Event: ${ev.title}`;
  document.getElementById("announce-text").value = "";
  document.getElementById("announce-modal").classList.remove("hidden");
}

function handleAnnouncementSubmit(e) {
  e.preventDefault();
  const eventId = document.getElementById("announce-event-id").value;
  const text = document.getElementById("announce-text").value.trim();
  const ev = events.find((item) => item.id === eventId);
  if (!ev || !text) return;

  ev.updates = ev.updates || [];
  ev.updates.unshift({
    text,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  });

  saveState();
  closeModal("announce-modal");
  renderAll();
  showToast("Notice broadcast to students!");
}

// ==================== PARTICIPANT MANAGEMENT & CSV ====================
function populateAdminEventFilter() {
  const select = document.getElementById("admin-event-filter");
  const current = select.value;
  select.innerHTML =
    `<option value="All">All Campus Events (${registrations.length})</option>` +
    events
      .map(
        (ev) =>
          `<option value="${ev.id}">${escapeHtml(ev.title)} (${getEventRegCount(ev.id)})</option>`
      )
      .join("");
  if ([...select.options].some((o) => o.value === current)) {
    select.value = current;
  }
}

function renderAdminParticipants() {
  populateAdminEventFilter();
  const filterId = document.getElementById("admin-event-filter").value;
  const search = (document.getElementById("admin-participant-search")?.value || "").trim().toLowerCase();
  const statusFilter = document.getElementById("admin-status-filter")?.value || "All";
  const tbody = document.getElementById("participants-tbody");

  const list = registrations.filter((r) => {
    const matchEvent = filterId === "All" || r.eventId === filterId;
    const matchStatus =
      statusFilter === "All" ||
      (statusFilter === "CheckedIn" && r.checkedIn) ||
      (statusFilter === "Pending" && !r.checkedIn);
    const matchSearch =
      !search ||
      r.name.toLowerCase().includes(search) ||
      r.rollNo.toLowerCase().includes(search) ||
      r.email.toLowerCase().includes(search) ||
      r.ticketId.toLowerCase().includes(search);
    return matchEvent && matchStatus && matchSearch;
  });

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:1.5rem;">No matching student registrations found.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((r) => {
      const ev = events.find((e) => e.id === r.eventId);
      return `
        <tr>
          <td><span class="pass-id">${escapeHtml(r.ticketId)}</span></td>
          <td><strong>${escapeHtml(r.name)}</strong><br><small class="muted">${escapeHtml(r.email)}</small></td>
          <td>${escapeHtml(r.rollNo)}<br><small class="muted">${escapeHtml(r.dept || "Student")}</small></td>
          <td>${ev ? escapeHtml(ev.title) : "Deleted Event"}</td>
          <td>
            <span class="badge ${r.checkedIn ? "badge-success" : "badge-warn"}">
              ${r.checkedIn ? "Checked In" : "Pending"}
            </span>
          </td>
          <td>
            <div class="row-actions">
              <button class="btn-success btn-sm" onclick="toggleCheckIn('${r.ticketId}')">
                ${r.checkedIn ? "Undo" : "Check In"}
              </button>
              <button class="btn-danger btn-sm" onclick="deleteRegistration('${r.ticketId}')">
                Remove
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function toggleCheckIn(ticketId) {
  const reg = registrations.find((r) => r.ticketId === ticketId);
  if (!reg) return;
  reg.checkedIn = !reg.checkedIn;
  saveState();
  renderAll();
  showToast(reg.checkedIn ? `${reg.name} checked in!` : `Check-in reverted.`);
}

function deleteRegistration(ticketId) {
  registrations = registrations.filter((r) => r.ticketId !== ticketId);
  saveState();
  renderAll();
  showToast("Registration removed.");
}

function exportParticipantsCSV() {
  const filterId = document.getElementById("admin-event-filter").value;
  const list =
    filterId === "All" ? registrations : registrations.filter((r) => r.eventId === filterId);

  if (list.length === 0) {
    showToast("No registrations to export.");
    return;
  }

  const headers = ["Pass ID", "Student Name", "Email", "Roll No", "Department", "Event", "Status", "Registered At"];
  const rows = list.map((r) => {
    const ev = events.find((e) => e.id === r.eventId);
    return [
      r.ticketId,
      r.name,
      r.email,
      r.rollNo,
      r.dept || "",
      ev ? ev.title : r.eventId,
      r.checkedIn ? "Checked In" : "Registered",
      r.registeredAt,
    ]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `rungta-eventhub-attendance-${Date.now()}.csv`;
  link.click();
  showToast("Attendance CSV exported!");
}

// ==================== MODALS & INIT ====================
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function closeModalOnBackdrop(e, id) {
  if (e.target.id === id) closeModal(id);
}

function renderAll() {
  renderParticipantEvents();
  renderMyRegistrations();
  renderAdminStats();
  renderAdminEvents();
  renderAdminParticipants();
}
// ==================== ORGANISER TIME-SAVERS ====================
function handleQuickCheckIn() {
  const input = document.getElementById("quick-checkin-input");
  const query = input.value.trim().toLowerCase();
  if (!query) return;

  const reg = registrations.find(
    (r) => r.ticketId.toLowerCase() === query || r.rollNo.toLowerCase() === query
  );

  if (!reg) {
    showToast("No registration found for that Pass ID or Roll No.");
    return;
  }

  if (reg.checkedIn) {
    showToast(`${reg.name} is already checked in!`);
  } else {
    reg.checkedIn = true;
    saveState();
    renderAll();
    showToast(`Checked in: ${reg.name} (${reg.ticketId})`);
  }
  input.value = "";
  input.focus();
}

function copyWhatsAppInvite(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;
  const seatsLeft = Math.max(0, ev.capacity - getEventRegCount(ev.id));
  const msg =
    `📢 *${ev.title}*\n` +
    `🏛️ Hosted by: ${ev.club || "Rungta University"}\n` +
    `📅 Date: ${ev.date} (${ev.time})\n` +
    `📍 Venue: ${ev.venue}\n` +
    `🎟️ Seats Left: ${seatsLeft}/${ev.capacity}\n\n` +
    `Register now on Rungta EventHub!`;

  navigator.clipboard.writeText(msg).then(() => {
    showToast("WhatsApp invite copied to clipboard!");
  });
}

function duplicateEvent(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;
  const copy = {
    ...structuredClone(ev),
    id: "RU-" + Math.floor(100 + Math.random() * 900),
    title: `${ev.title} (Copy)`,
    closed: false,
    updates: [],
  };
  events.unshift(copy);
  saveState();
  renderAll();
  showToast("Event duplicated! Click Edit to customize.");
}

function toggleEventClosed(eventId) {
  const ev = events.find((e) => e.id === eventId);
  if (!ev) return;
  ev.closed = !ev.closed;
  saveState();
  renderAll();
  showToast(ev.closed ? "Registrations paused." : "Registrations reopened!");
}

renderAll();