let courses = {};
let currentCourse = null;
let currentView = "attendance";
let currentDate = new Date().toLocaleDateString("es-ES", {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
});

let currentDateKey = new Date().toISOString().split("T")[0];

// Sistema de notificaciones
function showNotification(message, type = "info", title = "", duration = 4000) {
  const container = document.getElementById("notificationContainer");

  const icons = {
    success: "✓",
    error: "✕",
    warning: "⚠",
    info: "ℹ",
  };

  const titles = {
    success: title || "Éxito",
    error: title || "Error",
    warning: title || "Advertencia",
    info: title || "Información",
  };

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <div class="notification-icon">${icons[type]}</div>
    <div class="notification-content">
      <div class="notification-title">${titles[type]}</div>
      <div class="notification-message">${message}</div>
    </div>
    <button class="notification-close" onclick="closeNotification(this)">×</button>
  `;

  container.appendChild(notification);

  // Auto-cerrar después del tiempo especificado
  setTimeout(() => {
    closeNotification(notification.querySelector(".notification-close"));
  }, duration);
}

function closeNotification(button) {
  const notification = button.closest(".notification");
  notification.classList.add("hiding");
  setTimeout(() => {
    notification.remove();
  }, 300);
}

function loadData() {
  const savedCourses = localStorage.getItem("courses");
  const savedCurrentCourse = localStorage.getItem("currentCourse");

  courses = savedCourses ? JSON.parse(savedCourses) : {};
  currentCourse = savedCurrentCourse;

  Object.keys(courses).forEach((courseId) => {
    if (!courses[courseId].evaluations) {
      courses[courseId].evaluations = [];
    }
    if (!courses[courseId].grades) {
      courses[courseId].grades = {};
    }
    if (!courses[courseId].attendanceHistory) {
      courses[courseId].attendanceHistory = {};
    }

    if (!courses[courseId].attendanceHistory[currentDateKey]) {
      courses[courseId].attendanceHistory[currentDateKey] = {};
    }
  });

  saveData();
}

function saveData() {
  localStorage.setItem("courses", JSON.stringify(courses));
  localStorage.setItem("currentCourse", currentCourse);
}

function init() {
  loadData();
  document.getElementById("currentDate").textContent = currentDate;
  renderTabs();
  showCourse(currentCourse);

  document.addEventListener("click", function (e) {
    const menu = document.getElementById("dropdownMenu");
    const menuBtn = document.getElementById("menuBtn");
    if (!menu.contains(e.target) && !menuBtn.contains(e.target)) {
      menu.classList.remove("active");
    }
  });
}

function toggleMenu() {
  const menu = document.getElementById("dropdownMenu");
  menu.classList.toggle("active");
}

function closeMenu() {
  document.getElementById("dropdownMenu").classList.remove("active");
}

function switchView(view) {
  currentView = view;

  document.querySelectorAll(".view-tab").forEach((tab) => {
    tab.classList.remove("active");
  });
  event.target.classList.add("active");

  if (view === "attendance") {
    document.getElementById("attendanceView").style.display = "block";
    document.getElementById("gradesView").style.display = "none";
    document.getElementById("historyView").style.display = "none";
  } else if (view === "grades") {
    document.getElementById("attendanceView").style.display = "none";
    document.getElementById("gradesView").style.display = "block";
    document.getElementById("historyView").style.display = "none";
    updateGradesTable();
  } else if (view === "history") {
    document.getElementById("attendanceView").style.display = "none";
    document.getElementById("gradesView").style.display = "none";
    document.getElementById("historyView").style.display = "block";
    updateHistoryView();
  }
}

function showAddCoursePrompt() {
  const courseName = prompt("Ingresa el nombre del curso:");
  if (courseName && courseName.trim()) {
    addCourse(courseName.trim());
  }
}

function addCourse(courseName) {
  const existingCourse = Object.values(courses).find(
    (course) => course.name.toLowerCase() === courseName.toLowerCase()
  );

  if (existingCourse) {
    showNotification("Ya existe un curso con ese nombre.", "error");
    return;
  }

  const courseId = "course_" + Date.now();
  courses[courseId] = {
    id: courseId,
    name: courseName,
    students: [],
    evaluations: [],
    grades: {},
  };

  currentCourse = courseId;
  saveData();
  renderTabs();
  showCourse(courseId);
}

function renderTabs() {
  const tabsContainer = document.getElementById("courseTabs");

  if (Object.keys(courses).length === 0) {
    tabsContainer.innerHTML =
      '<button class="add-tab-btn" onclick="showAddCoursePrompt()">+ Agregar Curso</button>';
    return;
  }

  let tabsHTML = "";
  Object.values(courses).forEach((course) => {
    const isActive = course.id === currentCourse ? "active" : "";
    tabsHTML += `<button class="tab ${isActive}" onclick="showCourse('${course.id}')">${course.name}</button>`;
  });
  tabsHTML +=
    '<button class="add-tab-btn" onclick="showAddCoursePrompt()">+</button>';

  tabsContainer.innerHTML = tabsHTML;
}

function showCourse(courseId) {
  currentCourse = courseId;
  currentView = "attendance";
  saveData();

  const course = courses[courseId];

  document.getElementById("initialState").style.display = "none";

  if (course) {
    document.getElementById("viewTabsContainer").style.display = "block";

    document.querySelectorAll(".view-tab").forEach((tab) => {
      tab.classList.remove("active");
    });
    document.querySelector(".view-tab").classList.add("active");

    document.getElementById("attendanceView").style.display = "block";
    document.getElementById("gradesView").style.display = "none";

    document.getElementById("studentsListSection").style.display = "block";
    document.getElementById("statsSection").style.display = "block";

    document.getElementById("addColumnSection").style.display = "block";
    document.getElementById("gradesTableSection").style.display = "block";
    document.getElementById("gradesManagementSection").style.display = "block";

    document.getElementById("historyStatsSection").style.display = "block";
    document.getElementById("historyTableSection").style.display = "block";

    document.getElementById("studentManagementSection").style.display = "block";
    document.getElementById("courseManagementSection").style.display = "block";
    document.getElementById("dataManagementSection").style.display = "block";

    document.getElementById("currentCourseName").textContent = course.name;

    renderTabs();
    updateStudentsList();
    loadTodayAttendance();
    updateStats();
    initializeDatePicker();
  } else {
    if (Object.keys(courses).length === 0) {
      document.getElementById("initialState").style.display = "block";
      document.getElementById("viewTabsContainer").style.display = "none";
      document.getElementById("attendanceView").style.display = "none";
      document.getElementById("gradesView").style.display = "none";
      document.getElementById("studentManagementSection").style.display =
        "none";
      document.getElementById("courseManagementSection").style.display = "none";
      document.getElementById("dataManagementSection").style.display = "none";
      document.getElementById("currentCourseName").textContent =
        "Sin curso seleccionado";
    }
  }
}

function renameCourse() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) return;

  const currentName = courses[currentCourse].name;
  const newName = prompt("Nuevo nombre del curso:", currentName);

  if (newName && newName.trim() && newName.trim() !== currentName) {
    const existingCourse = Object.values(courses).find(
      (course) =>
        course.name.toLowerCase() === newName.trim().toLowerCase() &&
        course.id !== currentCourse
    );

    if (existingCourse) {
      alert("Ya existe un curso con ese nombre.");
      return;
    }

    courses[currentCourse].name = newName.trim();
    saveData();
    renderTabs();
    document.getElementById("currentCourseName").textContent = newName.trim();
  }
}

function deleteCourse() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) return;

  const courseName = courses[currentCourse].name;
  if (
    confirm(
      `¿Estás seguro de que quieres eliminar el curso "${courseName}" y todos sus datos?`
    )
  ) {
    delete courses[currentCourse];

    const remainingCourses = Object.keys(courses);
    currentCourse = remainingCourses.length > 0 ? remainingCourses[0] : null;

    saveData();
    renderTabs();
    showCourse(currentCourse);
  }
}

function openAddStudentModal() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) {
    alert("Primero selecciona o crea un curso.");
    return;
  }
  document.getElementById("addStudentModal").classList.add("active");
  document.getElementById("modalStudentName").focus();
}

function closeAddStudentModal() {
  document.getElementById("addStudentModal").classList.remove("active");
  document.getElementById("modalStudentName").value = "";
  document.getElementById("modalStudentLastName").value = "";
}

function addStudentFromModal() {
  if (!currentCourse || !courses[currentCourse]) return;

  const name = document.getElementById("modalStudentName").value.trim();
  const lastName = document.getElementById("modalStudentLastName").value.trim();

  if (name && lastName) {
    const students = courses[currentCourse].students;

    const existingStudent = students.find(
      (s) =>
        s.name.toLowerCase() === name.toLowerCase() &&
        s.lastName.toLowerCase() === lastName.toLowerCase()
    );

    if (existingStudent) {
      showNotification(
        "Este estudiante ya está registrado en el curso.",
        "error"
      );
      return;
    }

    const student = {
      id: Date.now(),
      name: name,
      lastName: lastName,
      attendance: "not-marked",
    };

    students.push(student);
    saveData();
    updateStudentsList();
    updateStats();
    updateGradesTable();
    closeAddStudentModal();
  } else {
    if (!name || !lastName) {
      showNotification(
        "Por favor, ingresa el nombre y apellido del estudiante.",
        "warning"
      );
      return;
    }
  }
}

function openEditStudentsModal() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) {
    alert("Primero selecciona o crea un curso.");
    return;
  }

  const students = courses[currentCourse].students;
  const container = document.getElementById("editStudentsList");

  let html = '<div style="display: flex; flex-direction: column; gap: 12px;">';

  html += `
                <div style="border: 2px solid #37352f; border-radius: 4px; padding: 12px; background: #f7f6f3;">
                    <div style="font-weight: 600; margin-bottom: 8px; color: #37352f; font-size: 14px;">Nuevo Estudiante</div>
                    <div style="display: flex; gap: 8px;">
                        <input type="text" 
                            id="new-student-name" 
                            style="flex: 1; padding: 6px 8px; border: 1px solid #e9e9e7; border-radius: 4px; font-size: 14px;"
                            placeholder="Nombre">
                        <input type="text" 
                            id="new-student-lastname" 
                            style="flex: 1; padding: 6px 8px; border: 1px solid #e9e9e7; border-radius: 4px; font-size: 14px;"
                            placeholder="Apellido">
                        <button onclick="addStudentFromEditModal()" 
                            style="padding: 6px 16px; background: #37352f; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; white-space: nowrap;">
                            Agregar
                        </button>
                    </div>
                </div>
            `;

  if (students.length === 0) {
    html +=
      '<p style="text-align: center; color: #787774; padding: 20px;">No hay estudiantes registrados. Agrega el primero arriba.</p>';
  } else {
    students.forEach((student) => {
      html += `
                        <div style="border: 1px solid #e9e9e7; border-radius: 4px; padding: 12px;">
                            <div style="display: flex; gap: 8px; align-items: center;">
                                <input type="text" value="${student.name}" 
                                    id="edit-name-${student.id}" 
                                    onchange="autoSaveStudentEdit(${student.id})"
                                    style="flex: 1; padding: 6px 8px; border: 1px solid #e9e9e7; border-radius: 4px; font-size: 14px;"
                                    placeholder="Nombre">
                                <input type="text" value="${student.lastName}" 
                                    id="edit-lastname-${student.id}" 
                                    onchange="autoSaveStudentEdit(${student.id})"
                                    style="flex: 1; padding: 6px 8px; border: 1px solid #e9e9e7; border-radius: 4px; font-size: 14px;"
                                    placeholder="Apellido">
                                <button onclick="removeStudent(${student.id}); updateEditStudentsList();" 
                                    style="padding: 6px 12px; background: #f7f6f3; color: #e74c3c; border: 1px solid #e9e9e7; border-radius: 4px; cursor: pointer; font-size: 13px;">
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    `;
    });
  }
  html += "</div>";
  container.innerHTML = html;

  document.getElementById("editStudentsModal").classList.add("active");

  setTimeout(() => {
    const newNameInput = document.getElementById("new-student-name");
    if (newNameInput) newNameInput.focus();
  }, 100);
}

function closeEditStudentsModal() {
  document.getElementById("editStudentsModal").classList.remove("active");
}

function autoSaveStudentEdit(studentId) {
  if (!currentCourse || !courses[currentCourse]) return;

  const newName = document
    .getElementById(`edit-name-${studentId}`)
    .value.trim();
  const newLastName = document
    .getElementById(`edit-lastname-${studentId}`)
    .value.trim();

  if (!newName || !newLastName) {
    return;
  }

  const student = courses[currentCourse].students.find(
    (s) => s.id === studentId
  );
  if (student) {
    student.name = newName;
    student.lastName = newLastName;
    saveData();
    updateStudentsList();
    updateGradesTable();
  }
}

function addStudentFromEditModal() {
  if (!currentCourse || !courses[currentCourse]) return;

  const name = document.getElementById("new-student-name").value.trim();
  const lastName = document.getElementById("new-student-lastname").value.trim();

  if (!name || !lastName) {
    alert("Por favor, ingresa el nombre y apellido del estudiante.");
    return;
  }

  const students = courses[currentCourse].students;

  const existingStudent = students.find(
    (s) =>
      s.name.toLowerCase() === name.toLowerCase() &&
      s.lastName.toLowerCase() === lastName.toLowerCase()
  );

  if (existingStudent) {
    alert("Este estudiante ya está registrado en el curso.");
    return;
  }

  const student = {
    id: Date.now(),
    name: name,
    lastName: lastName,
    attendance: "not-marked",
  };

  students.push(student);
  saveData();
  updateStudentsList();
  updateStats();
  updateGradesTable();

  updateEditStudentsList();
}

function updateEditStudentsList() {
  if (
    document.getElementById("editStudentsModal").classList.contains("active")
  ) {
    openEditStudentsModal();
  }
}

function markAttendance(studentId, status) {
  if (!currentCourse || !courses[currentCourse]) return;

  const student = courses[currentCourse].students.find(
    (s) => s.id === studentId
  );
  if (student) {
    student.attendance = status;
    updateStudentsList();
    updateStats();
  }
}

function removeStudent(studentId) {
  if (!currentCourse || !courses[currentCourse]) return;

  if (confirm("¿Estás seguro de que quieres eliminar este estudiante?")) {
    courses[currentCourse].students = courses[currentCourse].students.filter(
      (s) => s.id !== studentId
    );

    Object.keys(courses[currentCourse].grades).forEach((evalId) => {
      delete courses[currentCourse].grades[evalId][studentId];
    });

    saveData();
    updateStudentsList();
    updateStats();
    updateGradesTable();
  }
}

function updateStudentsList() {
  const container = document.getElementById("studentsList");

  if (
    !currentCourse ||
    !courses[currentCourse] ||
    courses[currentCourse].students.length === 0
  ) {
    container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">👨‍🎓</div>
                <p>No hay estudiantes registrados en este curso.</p>
            </div>
        `;
    return;
  }

  const students = courses[currentCourse].students;

  const studentsHTML = students
    .map((student) => {
      const attendance = student.attendance || "not-marked";
      const statusText = {
        present: "Presente",
        absent: "Ausente",
        "not-marked": "Sin marcar",
      };

      return `
            <div class="student-item">
                <div class="student-info">
                    <strong>${student.name} ${student.lastName}</strong>
                    <span class="attendance-status ${attendance}">
                        ${statusText[attendance]}
                    </span>
                </div>
                <div class="student-actions">
                    <button class="btn btn-small btn-success" onclick="markAttendance(${student.id}, 'present')">
                        ✓ Presente
                    </button>
                    <button class="btn btn-small btn-danger" onclick="markAttendance(${student.id}, 'absent')">
                        ✗ Ausente
                    </button>
                </div>
            </div>
        `;
    })
    .join("");

  container.innerHTML = studentsHTML;
}

function updateStats() {
  if (!currentCourse || !courses[currentCourse]) {
    document.getElementById("totalStudents").textContent = "0";
    document.getElementById("presentStudents").textContent = "0";
    document.getElementById("absentStudents").textContent = "0";
    document.getElementById("attendancePercentage").textContent = "0%";
    return;
  }

  const students = courses[currentCourse].students;

  const total = students.length;
  let present = 0;
  let absent = 0;

  students.forEach((student) => {
    const status = student.attendance || "not-marked";
    if (status === "present") present++;
    if (status === "absent") absent++;
  });

  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  document.getElementById("totalStudents").textContent = total;
  document.getElementById("presentStudents").textContent = present;
  document.getElementById("absentStudents").textContent = absent;
  document.getElementById("attendancePercentage").textContent =
    percentage + "%";
}

function addEvaluationColumn() {
  if (!currentCourse || !courses[currentCourse]) return;

  const date = document.getElementById("evaluationDate").value;
  const description = document
    .getElementById("evaluationDescription")
    .value.trim();

  if (!date || !description) {
    showNotification(
      "Por favor completa la fecha y descripción de la evaluación.",
      "warning"
    );
    return;
  }

  const evaluation = {
    id: "eval_" + Date.now(),
    date: date,
    description: description,
  };

  courses[currentCourse].evaluations.push(evaluation);
  courses[currentCourse].grades[evaluation.id] = {};

  document.getElementById("evaluationDate").value = "";
  document.getElementById("evaluationDescription").value = "";

  saveData();
  updateGradesTable();
}

function updateGradesTable() {
  if (!currentCourse || !courses[currentCourse]) return;

  const course = courses[currentCourse];
  const students = course.students;
  const evaluations = course.evaluations || [];

  const thead = document.querySelector("#gradesTable thead tr");
  let headersHTML = "<th>Estudiante</th>";

  evaluations.forEach((eval) => {
    const formattedDate = new Date(eval.date + "T00:00:00").toLocaleDateString(
      "es-ES"
    );
    headersHTML += `
                    <th>
                        <div class="column-header">
                            <span class="column-date">${formattedDate}</span>
                            <span class="column-description">${eval.description}</span>
                            <button class="delete-column-btn" onclick="deleteEvaluationColumn('${eval.id}')">Eliminar</button>
                        </div>
                    </th>
                `;
  });

  thead.innerHTML = headersHTML;

  const tbody = document.getElementById("gradesTableBody");

  if (students.length === 0) {
    tbody.innerHTML = `
                    <tr>
                        <td colspan="${
                          evaluations.length + 1
                        }" style="text-align: center; padding: 40px; color: #787774;">
                            No hay estudiantes registrados en este curso.
                        </td>
                    </tr>
                `;
    return;
  }

  let rowsHTML = "";
  students.forEach((student) => {
    rowsHTML += `
                    <tr>
                        <td class="student-name-cell">${student.name} ${student.lastName}</td>
                `;

    evaluations.forEach((eval) => {
      const grade = course.grades[eval.id]?.[student.id] || "";
      rowsHTML += `
                        <td>
                            <input 
                                type="text" 
                                class="grade-input" 
                                value="${grade}"
                                onchange="updateGrade('${eval.id}', ${student.id}, this.value)"
                                placeholder="-"
                            >
                        </td>
                    `;
    });

    rowsHTML += "</tr>";
  });

  tbody.innerHTML = rowsHTML;
}

function updateGrade(evalId, studentId, grade) {
  if (!currentCourse || !courses[currentCourse]) return;

  if (!courses[currentCourse].grades[evalId]) {
    courses[currentCourse].grades[evalId] = {};
  }

  courses[currentCourse].grades[evalId][studentId] = grade.trim();
  saveData();
}

function deleteEvaluationColumn(evalId) {
  if (!currentCourse || !courses[currentCourse]) return;

  if (
    confirm(
      "¿Estás seguro de que quieres eliminar esta evaluación y todas sus calificaciones?"
    )
  ) {
    courses[currentCourse].evaluations = courses[
      currentCourse
    ].evaluations.filter((e) => e.id !== evalId);
    delete courses[currentCourse].grades[evalId];

    saveData();
    updateGradesTable();
  }
}

function clearAllGrades() {
  if (!currentCourse || !courses[currentCourse]) return;

  if (
    confirm(
      "¿Estás seguro de que quieres borrar TODAS las calificaciones? Las evaluaciones se mantendrán pero sin notas."
    )
  ) {
    Object.keys(courses[currentCourse].grades).forEach((evalId) => {
      courses[currentCourse].grades[evalId] = {};
    });

    saveData();
    updateGradesTable();
    showNotification(
      "Todas las calificaciones han sido eliminadas.",
      "success"
    );
  }
}

function clearCourseData() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) return;

  const courseName = courses[currentCourse].name;
  if (
    confirm(
      `¿Estás seguro de que quieres eliminar todos los estudiantes del curso "${courseName}"?`
    )
  ) {
    courses[currentCourse].students = [];
    courses[currentCourse].grades = {};
    saveData();
    updateStudentsList();
    updateStats();
    updateGradesTable();
    showNotification(
      "Todos los estudiantes han sido eliminados del curso.",
      "warning"
    );
  }
}

function resetAttendance() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) return;

  const courseName = courses[currentCourse].name;
  if (
    confirm(
      `¿Quieres resetear la asistencia del curso "${courseName}"? Los estudiantes se mantendrán pero su asistencia se marcará como "Sin marcar".`
    )
  ) {
    courses[currentCourse].students.forEach((student) => {
      student.attendance = "not-marked";
    });
    saveData();
    updateStudentsList();
    updateStats();
    showNotification("La asistencia ha sido reseteada.", "success");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const modalStudentNameInput = document.getElementById("modalStudentName");
  const modalStudentLastNameInput = document.getElementById(
    "modalStudentLastName"
  );

  if (modalStudentNameInput) {
    modalStudentNameInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        modalStudentLastNameInput.focus();
      }
    });
  }

  if (modalStudentLastNameInput) {
    modalStudentLastNameInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        addStudentFromModal();
      }
    });
  }

  document
    .getElementById("editStudentsList")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        if (e.target.id === "new-student-name") {
          const lastNameInput = document.getElementById("new-student-lastname");
          if (lastNameInput) lastNameInput.focus();
        } else if (e.target.id === "new-student-lastname") {
          addStudentFromEditModal();
        }
      }
    });
});

function updateHistoryView() {
  if (!currentCourse || !courses[currentCourse]) return;

  const course = courses[currentCourse];
  const students = course.students;
  const history = course.attendanceHistory || {};
  const dates = Object.keys(history).sort().reverse();

  let totalDays = dates.length;
  let totalPresent = 0;
  let totalAbsent = 0;
  let totalMarked = 0;

  dates.forEach((date) => {
    const dayData = history[date];
    Object.values(dayData).forEach((status) => {
      if (status === "present") {
        totalPresent++;
        totalMarked++;
      } else if (status === "absent") {
        totalAbsent++;
        totalMarked++;
      }
    });
  });

  const avgAttendance =
    totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;

  document.getElementById("historyTotalDays").textContent = totalDays;
  document.getElementById("historyAvgAttendance").textContent =
    avgAttendance + "%";
  document.getElementById("historyTotalPresent").textContent = totalPresent;
  document.getElementById("historyTotalAbsent").textContent = totalAbsent;

  const thead = document.querySelector("#historyTable thead tr");
  let headersHTML = "<th>Estudiante</th>";

  dates.forEach((dateKey) => {
    const date = new Date(dateKey + "T00:00:00");
    const formattedDate = date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    headersHTML += `
            <th style="text-align: center;">
                <div>${formattedDate}</div>
                <button class="delete-column-btn" onclick="deleteHistoryDate('${dateKey}')" style="margin-top: 4px;">
                    Eliminar
                </button>
            </th>
        `;
  });

  thead.innerHTML = headersHTML;

  const tbody = document.getElementById("historyTableBody");

  if (students.length === 0) {
    tbody.innerHTML = `
            <tr>
                <td colspan="${
                  dates.length + 1
                }" style="text-align: center; padding: 40px; color: #787774;">
                    No hay estudiantes registrados en este curso.
                </td>
            </tr>
        `;
    return;
  }

  let rowsHTML = "";
  students.forEach((student) => {
    rowsHTML += `<tr><td class="student-name-cell">${student.name} ${student.lastName}</td>`;

    dates.forEach((dateKey) => {
      const status = history[dateKey]?.[student.id] || "not-marked";

      rowsHTML += `
                <td style="text-align: center;">
                    <select 
                        onchange="updateHistoryAttendance('${dateKey}', ${
        student.id
      }, this.value)"
                        style="padding: 4px 8px; border: 1px solid #e9e9e7; border-radius: 4px; font-size: 13px; cursor: pointer; background: #ffffff;">
                        <option value="not-marked" ${
                          status === "not-marked" ? "selected" : ""
                        }>-</option>
                        <option value="present" ${
                          status === "present" ? "selected" : ""
                        }>✓ Presente</option>
                        <option value="absent" ${
                          status === "absent" ? "selected" : ""
                        }>✗ Ausente</option>
                    </select>
                </td>
            `;
    });

    rowsHTML += "</tr>";
  });

  tbody.innerHTML = rowsHTML;
}

function exportCompleteData() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) {
    showNotification("No hay curso seleccionado.", "error");
    return;
  }

  const course = courses[currentCourse];
  const students = course.students;
  const evaluations = course.evaluations || [];
  const history = course.attendanceHistory || {};
  const dates = Object.keys(history).sort();

  if (students.length === 0) {
    showNotification("No hay estudiantes para exportar.", "error");
    return;
  }

  let exportText = `╔════════════════════════════════════════════════════════════╗\n`;
  exportText += `║          REPORTE COMPLETO DEL CURSO                        ║\n`;
  exportText += `╚════════════════════════════════════════════════════════════╝\n\n`;

  exportText += `CURSO: ${course.name}\n`;
  exportText += `Fecha de exportación: ${new Date().toLocaleDateString(
    "es-ES",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  )}\n`;
  exportText += `Total de estudiantes: ${students.length}\n`;
  exportText += `\n${"═".repeat(60)}\n\n`;

  // ========== LISTA DE ESTUDIANTES ==========
  exportText += `📋 LISTA DE ESTUDIANTES\n`;
  exportText += `${"─".repeat(60)}\n\n`;
  students.forEach((student, index) => {
    exportText += `${index + 1}. ${student.name} ${student.lastName}\n`;
  });
  exportText += `\n${"═".repeat(60)}\n\n`;

  // ========== HISTORIAL DE ASISTENCIA ==========
  if (dates.length > 0) {
    exportText += `📅 HISTORIAL DE ASISTENCIA\n`;
    exportText += `${"─".repeat(60)}\n\n`;

    // Calcular estadísticas globales
    let totalPresent = 0;
    let totalAbsent = 0;
    let totalMarked = 0;

    dates.forEach((date) => {
      const dayData = history[date];
      Object.values(dayData).forEach((status) => {
        if (status === "present") {
          totalPresent++;
          totalMarked++;
        } else if (status === "absent") {
          totalAbsent++;
          totalMarked++;
        }
      });
    });

    const avgAttendance =
      totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;

    exportText += `RESUMEN GENERAL:\n`;
    exportText += `  • Total de días registrados: ${dates.length}\n`;
    exportText += `  • Total de presentes: ${totalPresent}\n`;
    exportText += `  • Total de ausentes: ${totalAbsent}\n`;
    exportText += `  • Asistencia promedio: ${avgAttendance}%\n\n`;

    exportText += `DETALLE POR FECHA:\n\n`;

    // Tabla de asistencia
    exportText += `${"─".repeat(60)}\n`;
    exportText += "Estudiante".padEnd(30);
    dates.forEach((dateKey) => {
      const date = new Date(dateKey + "T00:00:00").toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
      });
      exportText += `${date}\t`;
    });
    exportText += "\n";
    exportText += `${"─".repeat(60)}\n`;

    students.forEach((student) => {
      const fullName = `${student.name} ${student.lastName}`;
      exportText += fullName.padEnd(30);

      dates.forEach((dateKey) => {
        const status = history[dateKey]?.[student.id] || "-";
        let symbol = "-";
        if (status === "present") symbol = "✓";
        if (status === "absent") symbol = "✗";
        exportText += `${symbol}\t`;
      });
      exportText += "\n";
    });

    exportText += `${"─".repeat(60)}\n`;

    // Estadísticas individuales
    exportText += `\nESTADÍSTICAS INDIVIDUALES:\n\n`;
    students.forEach((student) => {
      let presentCount = 0;
      let absentCount = 0;
      let totalDays = 0;

      dates.forEach((dateKey) => {
        const status = history[dateKey]?.[student.id];
        if (status === "present") {
          presentCount++;
          totalDays++;
        } else if (status === "absent") {
          absentCount++;
          totalDays++;
        }
      });

      const attendance =
        totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

      exportText += `${student.name} ${student.lastName}:\n`;
      exportText += `  Presente: ${presentCount} días | Ausente: ${absentCount} días | Asistencia: ${attendance}%\n\n`;
    });

    exportText += `\n${"═".repeat(60)}\n\n`;
  } else {
    exportText += `📅 HISTORIAL DE ASISTENCIA\n`;
    exportText += `${"─".repeat(60)}\n`;
    exportText += `No hay registros de asistencia.\n\n`;
    exportText += `${"═".repeat(60)}\n\n`;
  }

  // ========== EVALUACIONES Y CALIFICACIONES ==========
  if (evaluations.length > 0) {
    exportText += `📊 EVALUACIONES Y CALIFICACIONES\n`;
    exportText += `${"─".repeat(60)}\n\n`;

    // Tabla de calificaciones
    exportText += "Estudiante".padEnd(30);
    evaluations.forEach((eval) => {
      const date = new Date(eval.date + "T00:00:00").toLocaleDateString(
        "es-ES",
        {
          day: "2-digit",
          month: "2-digit",
        }
      );
      exportText += `${date}\t`;
    });
    exportText += "\n";

    exportText += " ".repeat(30);
    evaluations.forEach((eval) => {
      const desc = eval.description.substring(0, 8);
      exportText += `${desc}\t`;
    });
    exportText += "\n";
    exportText += `${"─".repeat(60)}\n`;

    students.forEach((student) => {
      const fullName = `${student.name} ${student.lastName}`;
      exportText += fullName.padEnd(30);

      evaluations.forEach((eval) => {
        const grade = course.grades[eval.id]?.[student.id] || "-";
        exportText += `${grade}\t`;
      });
      exportText += "\n";
    });

    exportText += `${"─".repeat(60)}\n\n`;

    // Detalle de evaluaciones
    exportText += `DETALLE DE EVALUACIONES:\n\n`;
    evaluations.forEach((eval, index) => {
      const date = new Date(eval.date + "T00:00:00").toLocaleDateString(
        "es-ES"
      );
      exportText += `${index + 1}. ${date} - ${eval.description}\n`;
    });

    exportText += `\n${"═".repeat(60)}\n\n`;
  } else {
    exportText += `📊 EVALUACIONES Y CALIFICACIONES\n`;
    exportText += `${"─".repeat(60)}\n`;
    exportText += `No hay evaluaciones registradas.\n\n`;
    exportText += `${"═".repeat(60)}\n\n`;
  }

  // ========== RESUMEN FINAL ==========
  exportText += `📈 RESUMEN GENERAL DEL CURSO\n`;
  exportText += `${"─".repeat(60)}\n\n`;
  exportText += `Curso: ${course.name}\n`;
  exportText += `Total de estudiantes: ${students.length}\n`;
  exportText += `Total de evaluaciones: ${evaluations.length}\n`;
  exportText += `Días de asistencia registrados: ${dates.length}\n`;

  if (dates.length > 0) {
    let totalPresent = 0;
    let totalMarked = 0;
    dates.forEach((date) => {
      const dayData = history[date];
      Object.values(dayData).forEach((status) => {
        if (status === "present") totalPresent++;
        if (status === "present" || status === "absent") totalMarked++;
      });
    });
    const avgAttendance =
      totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;
    exportText += `Asistencia promedio del curso: ${avgAttendance}%\n`;
  }

  exportText += `\n${"═".repeat(60)}\n`;
  exportText += `Reporte generado por Sistema de Asistencia\n`;
  exportText += `${new Date().toLocaleString("es-ES")}\n`;
  exportText += `${"═".repeat(60)}\n`;

  // Crear y descargar archivo
  const blob = new Blob([exportText], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const date = new Date().toLocaleDateString("es-ES").replace(/\//g, "-");
  link.download = `Reporte_Completo_${course.name.replace(
    /\s+/g,
    "_"
  )}_${date}.txt`;
  link.click();
}

function clearHistory() {
  if (!currentCourse || !courses[currentCourse]) return;

  const courseName = courses[currentCourse].name;
  if (
    confirm(
      `¿Estás seguro de que quieres borrar TODO el historial de asistencia del curso "${courseName}"?\n\nEsta acción NO se puede deshacer.`
    )
  ) {
    courses[currentCourse].attendanceHistory = {};
    courses[currentCourse].attendanceHistory[currentDateKey] = {};
    saveData();
    updateHistoryView();
    updateStats();
    updateStudentsList();
    showNotification("El historial ha sido eliminado.", "warning");
  }
}

function saveAttendanceToHistory() {
  if (!currentCourse || !courses[currentCourse]) return;

  // Obtener la fecha del input en lugar de usar currentDateKey
  const dateInput = document.getElementById("attendanceDatePicker");
  const selectedDate = dateInput.value;
  const students = courses[currentCourse].students;
  let markedCount = 0;

  if (!courses[currentCourse].attendanceHistory[selectedDate]) {
    courses[currentCourse].attendanceHistory[selectedDate] = {};
  }

  students.forEach((student) => {
    if (student.attendance && student.attendance !== "not-marked") {
      courses[currentCourse].attendanceHistory[selectedDate][student.id] =
        student.attendance;
      markedCount++;
    }
  });

  if (markedCount === 0) {
    showNotification("No hay asistencias marcadas para guardar.", "warning");
    return;
  }

  saveData();

  // Desmarcar asistencia después de guardar
  students.forEach((student) => {
    student.attendance = "not-marked";
  });

  updateStudentsList();
  updateStats();

  const dateDisplay = new Date(selectedDate + "T00:00:00").toLocaleDateString(
    "es-ES"
  );

  showNotification(`Asistencia guardada para el ${dateDisplay}`, "success");

  document.getElementById("saveAttendanceBtn").style.background = "#27ae60";
  setTimeout(() => {
    document.getElementById("saveAttendanceBtn").style.background = "#37352f";
  }, 2000);
}

function updateHistoryAttendance(dateKey, studentId, newStatus) {
  if (!currentCourse || !courses[currentCourse]) return;

  if (!courses[currentCourse].attendanceHistory[dateKey]) {
    courses[currentCourse].attendanceHistory[dateKey] = {};
  }

  if (newStatus === "not-marked") {
    delete courses[currentCourse].attendanceHistory[dateKey][studentId];
  } else {
    courses[currentCourse].attendanceHistory[dateKey][studentId] = newStatus;
  }

  saveData();
  updateHistoryView();
}

function deleteHistoryDate(dateKey) {
  if (!currentCourse || !courses[currentCourse]) return;

  const date = new Date(dateKey + "T00:00:00").toLocaleDateString("es-ES");

  if (
    confirm(
      `¿Estás seguro de que quieres eliminar toda la asistencia del día ${date}?`
    )
  ) {
    delete courses[currentCourse].attendanceHistory[dateKey];
    saveData();
    updateHistoryView();
    showNotification("Asistencia eliminada del historial.", "success");
  }
}

function loadTodayAttendance() {
  if (!currentCourse || !courses[currentCourse]) return;

  const todayAttendance =
    courses[currentCourse].attendanceHistory[currentDateKey] || {};
  const students = courses[currentCourse].students;

  students.forEach((student) => {
    student.attendance = todayAttendance[student.id] || "not-marked";
  });

  updateStudentsList();
  updateStats();
}

function changeAttendanceDate() {
  const dateInput = document.getElementById("attendanceDatePicker");
  const selectedDate = dateInput.value;

  if (!selectedDate) {
    showNotification("Por favor selecciona una fecha.", "warning");
    return;
  }

  // Guardar asistencia actual si hay cambios sin guardar
  const hasUnsaved = courses[currentCourse].students.some(
    (s) => s.attendance !== "not-marked"
  );

  if (hasUnsaved) {
    if (
      confirm(
        "Tienes cambios sin guardar. ¿Quieres guardarlos antes de cambiar de fecha?"
      )
    ) {
      saveAttendanceToHistory();
    }
  }

  // Cambiar a la nueva fecha
  currentDateKey = selectedDate;

  // Actualizar display de fecha
  const date = new Date(selectedDate + "T00:00:00");
  currentDate = date.toLocaleDateString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  document.getElementById("currentDate").textContent = currentDate;

  // Cargar asistencia de esa fecha
  loadTodayAttendance();
}

function initializeDatePicker() {
  const dateInput = document.getElementById("attendanceDatePicker");
  if (dateInput) {
    dateInput.value = currentDateKey;
  }
}

function exportJSON() {
  closeMenu();
  if (!currentCourse || !courses[currentCourse]) {
    showNotification("No hay curso seleccionado para exportar.", "error");
    return;
  }

  const course = courses[currentCourse];

  const exportData = {
    version: "1.0",
    exportDate: new Date().toISOString(),
    course: {
      id: course.id,
      name: course.name,
      students: course.students,
      evaluations: course.evaluations || [],
      grades: course.grades || {},
      attendanceHistory: course.attendanceHistory || {},
    },
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const date = new Date().toISOString().split("T")[0];
  link.download = `${course.name.replace(/\s+/g, "_")}_${date}.json`;
  link.click();
}

function triggerImportJSON() {
  closeMenu();
  document.getElementById("jsonFileInput").click();
}

function importJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const importedData = JSON.parse(e.target.result);

      // Validar estructura
      if (!importedData.course || !importedData.course.name) {
        showNotification(
          "Error: El archivo JSON no tiene el formato correcto.",
          "error"
        );
        return;
      }

      const importedCourse = importedData.course;

      // Verificar si ya existe un curso con ese nombre
      const existingCourse = Object.values(courses).find(
        (course) =>
          course.name.toLowerCase() === importedCourse.name.toLowerCase()
      );

      if (existingCourse) {
        if (
          !confirm(
            `Ya existe un curso llamado "${importedCourse.name}".\n\n¿Deseas reemplazarlo con los datos importados?`
          )
        ) {
          event.target.value = "";
          return;
        }
        // Mantener el ID existente
        importedCourse.id = existingCourse.id;
        courses[existingCourse.id] = importedCourse;
        currentCourse = existingCourse.id;
      } else {
        // Crear nuevo curso con nuevo ID
        const newCourseId = "course_" + Date.now();
        importedCourse.id = newCourseId;
        courses[newCourseId] = importedCourse;
        currentCourse = newCourseId;
      }

      // Asegurar que todos los campos existen
      if (!courses[currentCourse].evaluations) {
        courses[currentCourse].evaluations = [];
      }
      if (!courses[currentCourse].grades) {
        courses[currentCourse].grades = {};
      }
      if (!courses[currentCourse].attendanceHistory) {
        courses[currentCourse].attendanceHistory = {};
      }

      saveData();
      renderTabs();
      showCourse(currentCourse);
    } catch (error) {
      showNotification(
        "Error al importar el archivo JSON.\n\nAsegúrate de que sea un archivo válido exportado desde este sistema.",
        "error"
      );
      console.error("Error de importación:", error);
    }

    // Limpiar el input
    event.target.value = "";
  };

  reader.readAsText(file);
}

function exportAllCoursesJSON() {
  closeMenu();

  if (Object.keys(courses).length === 0) {
    showNotification("No hay cursos para exportar.", "error");
    return;
  }

  const exportData = {
    version: "1.0",
    exportDate: new Date().toISOString(),
    allCourses: courses,
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const date = new Date().toISOString().split("T")[0];
  link.download = `Todos_los_Cursos_${date}.json`;
  link.click();

  showNotification(
    `Todos los cursos exportados exitosamente. Total: ${
      Object.keys(courses).length
    }`,
    "success"
  );
}

function importAllCoursesJSON(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const importedData = JSON.parse(e.target.result);

      if (!importedData.allCourses) {
        showNotification(
          "Error: El archivo no contiene datos de cursos.",
          "error"
        );
        return;
      }

      if (
        !confirm(
          `Esto importará ${
            Object.keys(importedData.allCourses).length
          } curso(s).\n\n¿Deseas continuar? Los cursos con nombres duplicados serán reemplazados.`
        )
      ) {
        event.target.value = "";
        return;
      }

      const importedCourses = importedData.allCourses;
      let importedCount = 0;
      let replacedCount = 0;

      Object.values(importedCourses).forEach((importedCourse) => {
        const existingCourse = Object.values(courses).find(
          (course) =>
            course.name.toLowerCase() === importedCourse.name.toLowerCase()
        );

        if (existingCourse) {
          importedCourse.id = existingCourse.id;
          courses[existingCourse.id] = importedCourse;
          replacedCount++;
        } else {
          const newCourseId =
            "course_" +
            Date.now() +
            "_" +
            Math.random().toString(36).substr(2, 9);
          importedCourse.id = newCourseId;
          courses[newCourseId] = importedCourse;
          importedCount++;
        }
      });

      saveData();
      renderTabs();

      const firstCourseId = Object.keys(courses)[0];
      showCourse(firstCourseId);

      showNotification(
        `Importación completada. Nuevos cursos: ${importedCount}, Cursos reemplazados: ${replacedCount}`,
        "success"
      );
    } catch (error) {
      showNotification(
        "Error al importar el archivo.\n\nAsegúrate de que sea un archivo válido.",
        "error"
      );
      console.error("Error de importación:", error);
    }

    event.target.value = "";
  };

  reader.readAsText(file);
}

init();
initializeDatePicker();
