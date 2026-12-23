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

// Prevent booking dates in the past
const dateInput = document.getElementById("date");
dateInput.min = new Date().toISOString().split("T")[0];

// Booking form (demo only - no backend)
const form = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("name").value.trim();
  const service = document.getElementById("service").value;
  const date = document.getElementById("date").value;
  formMessage.textContent = `Thank you, ${name}! Your request for a ${service} on ${date} has been received. We'll contact you shortly to confirm.`;
  form.reset();
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();
