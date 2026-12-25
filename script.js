const STORAGE_KEY = "abc-college-students-v1";
const studentForm = document.querySelector("#studentForm");
const studentList = document.querySelector("#studentList");
const searchInput = document.querySelector("#search");
const studentCount = document.querySelector("#studentCount");
const formMessage = document.querySelector("#formMessage");

let students = [];

try {
	const storedStudents = localStorage.getItem("students") ?? localStorage.getItem("abc-college-students-v1") ?? "[]";
	const savedStudents = JSON.parse(storedStudents);
	students = Array.isArray(savedStudents) ? savedStudents : [];
} catch {
	students = [];
}

function displayStudents(data = students) {
	studentList.replaceChildren();
	studentCount.textContent = `${students.length} ${students.length === 1 ? "student" : "students"}`;

	if (data.length === 0) {
		const row = document.createElement("tr");
		row.className = "empty-row";
		const cell = document.createElement("td");
		cell.colSpan = 6;
		cell.textContent = students.length ? "No students match your search." : "No students yet. Add the first student using the form.";
		row.appendChild(cell);
		studentList.appendChild(row);
		return;
	}

	data.forEach((student) => {
		const row = document.createElement("tr");
		[student.name, student.enrollment, student.email, student.branch, student.semester].forEach((value) => {
			const cell = document.createElement("td");
			cell.textContent = value ?? "";
			row.appendChild(cell);
		});

		const actionCell = document.createElement("td");
		const deleteButton = document.createElement("button");
		deleteButton.type = "button";
		deleteButton.textContent = "Delete";
		deleteButton.className = "delete-btn";
		deleteButton.setAttribute("aria-label", `Delete ${student.name}`);
		deleteButton.addEventListener("click", () => deleteStudent(student.enrollment));
		actionCell.appendChild(deleteButton);
		row.appendChild(actionCell);
		studentList.appendChild(row);
	});
}

function saveStudents() {
	try {
		localStorage.setItem("students", JSON.stringify(students));
		return true;
	} catch {
		formMessage.textContent = "Could not save changes in this browser.";
		formMessage.classList.add("error");
		return false;
	}
}

function showMessage(message, isError = false) {
	formMessage.textContent = message;
	formMessage.classList.toggle("error", isError);
}

studentForm.addEventListener("submit", (event) => {
	event.preventDefault();
	if (!studentForm.reportValidity()) return;

	const student = {
		name: document.getElementById("name").value.trim(),
		enrollment: document.getElementById("enrollment").value.trim(),
		email: document.getElementById("email").value.trim(),
		branch: document.getElementById("branch").value,
		semester: document.getElementById("semester").value
	};

	if (students.some((item) => String(item.enrollment).toLowerCase() === student.enrollment.toLowerCase())) {
		formMessage.textContent = "Enrollment number already exists!";
		formMessage.classList.add("error");
		document.getElementById("enrollment").focus();
		return;
	}

	students.push(student);
	if (!saveStudents()) {
		students.pop();
		return;
	}

	studentForm.reset();
	searchInput.value = "";
	displayStudents();
	formMessage.textContent = "Student added successfully!";
	formMessage.classList.remove("error");
});

function deleteStudent(enrollment) {
	if (!confirm("Are you sure you want to delete this student?")) return;

	const previousStudents = students;
	students = students.filter((student) => student.enrollment !== enrollment);
	if (!saveStudents()) {
		students = previousStudents;
		return;
	}

	displayStudents(searchInput.value ? getFilteredStudents(searchInput.value) : students);
	formMessage.textContent = "Student deleted successfully.";
	formMessage.classList.remove("error");
}

function getFilteredStudents(query) {
	const normalizedQuery = query.toLowerCase();
	return students.filter((student) =>
		Object.values(student).some((value) => String(value).toLowerCase().includes(normalizedQuery))
	);
}

function searchStudent() {
	displayStudents(getFilteredStudents(searchInput.value));
}

searchInput.addEventListener("input", searchStudent);
displayStudents();
