const STORAGE_KEY = "wgu_term_courses_v1";

const DEFAULT_COURSES = [
  { id: 1, code: "C182", title: "Introduction to IT", cus: 4, completed: true },
  { id: 2, code: "D335", title: "Introduction to Programming in Python", cus: 3, completed: false },
  { id: 3, code: "C777", title: "Web Development Applications", cus: 6, completed: false }
];

let courses = loadCourses();

const form = document.getElementById("course-form");
const courseList = document.getElementById("course-list");
const cuSummary = document.getElementById("cu-summary");
const percentSummary = document.getElementById("percent-summary");
const progressFill = document.getElementById("progress-fill");
const resetBtn = document.getElementById("reset-btn");

function loadCourses() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : [...DEFAULT_COURSES];
}

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function render() {
  courseList.innerHTML = "";

  courses.forEach((course) => {
    const li = document.createElement("li");
    li.className = `course-item ${course.completed ? "completed" : ""}`;

    li.innerHTML = `
      <label class="course-info">
        <input type="checkbox" ${course.completed ? "checked" : ""} data-id="${course.id}" />
        <span class="course-label">
          <strong>${course.code}</strong>: ${course.title} (${course.cus} CUs)
        </span>
      </label>
      <button type="button" class="delete-btn" data-delete="${course.id}" aria-label="Remove ${course.code}">
        Remove
      </button>
    `;
    courseList.appendChild(li);
  });

  updateProgress();
}

function updateProgress() {
  const totalCUs = courses.reduce((sum, c) => sum + c.cus, 0);
  const completedCUs = courses
    .filter((c) => c.completed)
    .reduce((sum, c) => sum + c.cus, 0);

  const percent = totalCUs === 0 ? 0 : Math.round((completedCUs / totalCUs) * 100);

  cuSummary.textContent = `${completedCUs} / ${totalCUs} CUs Completed`;
  percentSummary.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

// Add new course
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const code = document.getElementById("course-code").value.trim().toUpperCase();
  const title = document.getElementById("course-title").value.trim();
  const cus = parseInt(document.getElementById("course-cus").value, 10);

  if (!code || !title || isNaN(cus)) return;

  courses.push({
    id: Date.now(),
    code,
    title,
    cus,
    completed: false
  });

  saveCourses();
  render();
  form.reset();
});

// Toggle completion or delete course
courseList.addEventListener("click", (e) => {
  const toggleId = e.target.getAttribute("data-id");
  const deleteId = e.target.getAttribute("data-delete");

  if (toggleId) {
    courses = courses.map((c) =>
      c.id === Number(toggleId) ? { ...c, completed: !c.completed } : c
    );
    saveCourses();
    render();
  }

  if (deleteId) {
    courses = courses.filter((c) => c.id !== Number(deleteId));
    saveCourses();
    render();
  }
});

// Reset to default courses
resetBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  courses = [...DEFAULT_COURSES];
  render();
});

render();