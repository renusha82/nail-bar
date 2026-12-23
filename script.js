/* ---------------- Auto-update: reload if a newer version is published ---------------- */
// When you publish changes, bump SITE_VERSION here, "version" in version.json,
// and the ?v= numbers on styles.css / script.js in index.html.
const SITE_VERSION = 5;

(async () => {
  try {
    const res = await fetch("version.json", { cache: "no-store" });
    const { version } = await res.json();
    const key = "nailbar-refreshed-to";
    if (version !== SITE_VERSION && sessionStorage.getItem(key) !== String(version)) {
      sessionStorage.setItem(key, String(version)); // prevents reload loops
      await fetch(location.href, { cache: "reload" }); // replace the stale copy in the browser cache
      location.reload();
    }
  } catch (err) {
    // Offline or blocked - just keep showing the current page.
  }
})();
// Header background on scroll
const header = document.getElementById("header");
window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 50);
});

// Mobile menu toggle
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
navToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => navLinks.classList.remove("open"))
);

/* ---------------- Booking calendar ---------------- */

// Opening hours per weekday (0 = Sunday): [open hour, close hour]
const OPENING_HOURS = {
  0: [10, 17], // Sunday
  1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], // Mon-Fri
  6: [9, 18], // Saturday
};
const MONTHS_AHEAD = 3; // how far in advance clients can book

const calTitle = document.getElementById("calTitle");
const calDays = document.getElementById("calDays");
const calPrev = document.getElementById("calPrev");
const calNext = document.getElementById("calNext");
const slotsWrap = document.getElementById("timeSlotsWrap");
const slotsEl = document.getElementById("timeSlots");
const selectionEl = document.getElementById("selection");

const today = new Date();
today.setHours(0, 0, 0, 0);
const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
const lastMonth = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD, 1);

let viewMonth = new Date(firstMonth);
let selectedDate = null;
let selectedTime = null;

const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
const formatDate = (d) =>
  d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const formatHour = (h) => `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`;

function renderCalendar() {
  calTitle.textContent = viewMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  calPrev.disabled = viewMonth <= firstMonth;
  calNext.disabled = viewMonth >= lastMonth;
  calDays.innerHTML = "";

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const startOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const maxDate = new Date(today.getFullYear(), today.getMonth() + MONTHS_AHEAD + 1, 0);

  for (let i = 0; i < startOffset; i++) calDays.appendChild(document.createElement("span"));

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cal-day";
    btn.textContent = day;
    btn.disabled = date < today || date > maxDate || availableSlots(date).length === 0;
    if (sameDay(date, today)) btn.classList.add("today");
    if (sameDay(date, selectedDate)) btn.classList.add("selected");
    btn.addEventListener("click", () => {
      selectedDate = date;
      selectedTime = null;
      renderCalendar();
      renderSlots();
    });
    calDays.appendChild(btn);
  }
}

// Hourly slots; last slot starts one hour before closing. Past times today are skipped.
function availableSlots(date) {
  const [open, close] = OPENING_HOURS[date.getDay()];
  const now = new Date();
  const slots = [];
  for (let h = open; h < close; h++) {
    if (sameDay(date, now) && h <= now.getHours()) continue;
    slots.push(h);
  }
  return slots;
}

function renderSlots() {
  slotsEl.innerHTML = "";
  if (!selectedDate) {
    slotsWrap.hidden = true;
    updateSelection();
    return;
  }
  slotsWrap.hidden = false;
  availableSlots(selectedDate).forEach((h) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot";
    btn.textContent = formatHour(h);
    if (selectedTime === h) btn.classList.add("selected");
    btn.addEventListener("click", () => {
      selectedTime = h;
      renderSlots();
    });
    slotsEl.appendChild(btn);
  });
  updateSelection();
}

function updateSelection() {
  if (selectedDate && selectedTime !== null) {
    selectionEl.textContent = `Selected: ${formatDate(selectedDate)} at ${formatHour(selectedTime)}`;
    selectionEl.classList.add("chosen");
  } else {
    selectionEl.textContent = selectedDate
      ? `${formatDate(selectedDate)} – now pick a time.`
      : "Please select a date and time.";
    selectionEl.classList.remove("chosen");
  }
}

calPrev.addEventListener("click", () => {
  viewMonth.setMonth(viewMonth.getMonth() - 1);
  renderCalendar();
});
calNext.addEventListener("click", () => {
  viewMonth.setMonth(viewMonth.getMonth() + 1);
  renderCalendar();
});

renderCalendar();
renderSlots();

/* ---------------- Booking form (demo only - no backend) ---------------- */
const form = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
const submitBtn = form.querySelector('button[type="submit"]');

// Web3Forms access key (from https://web3forms.com) - bookings are emailed to the address it was created for.
const WEB3FORMS_ACCESS_KEY = "";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selectedDate || selectedTime === null) {
    formMessage.textContent = "Please choose a date and time from the calendar.";
    document.getElementById("calendar").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const service = document.getElementById("service").value;
  const notes = document.getElementById("message").value.trim();
  const when = `${formatDate(selectedDate)} at ${formatHour(selectedTime)}`;

  // Until a Web3Forms key is added, just show the confirmation (no email is sent).
  if (!WEB3FORMS_ACCESS_KEY) {
    formMessage.textContent = `Thank you, ${name}! Your request for a ${service} on ${when} has been received. We'll contact you shortly to confirm.`;
    form.reset();
    selectedDate = null;
    selectedTime = null;
    renderCalendar();
    renderSlots();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  formMessage.textContent = "";

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `New Nail Bar booking: ${service} on ${when}`,
        from_name: "Nail Bar Website",
        replyto: email,
        "Client Name": name,
        "Client Email": email,
        "Client Phone": phone || "Not provided",
        Service: service,
        "Appointment Date": formatDate(selectedDate),
        "Appointment Time": formatHour(selectedTime),
        "Special Requests": notes || "None",
        botcheck: "",
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || "Submission failed");

    formMessage.textContent = `Thank you, ${name}! Your request for a ${service} on ${when} has been sent. We'll contact you shortly to confirm.`;
    form.reset();
    selectedDate = null;
    selectedTime = null;
    renderCalendar();
    renderSlots();
  } catch (err) {
    formMessage.textContent = "Sorry, we couldn't send your booking right now. Please try again or call us.";
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Request Booking";
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
