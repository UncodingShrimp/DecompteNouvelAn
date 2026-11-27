const currentYearElement = document.getElementById('current-year');

if (currentYearElement) {
  currentYearElement.textContent = String(new Date().getFullYear());
}
