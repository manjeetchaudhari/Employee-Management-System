// Login Check
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
}

// Elements
const modal = document.getElementById("employeeModal");
const close = document.querySelector(".close");

const viewId = document.getElementById("viewId");
const viewName = document.getElementById("viewName");
const viewDepartment = document.getElementById("viewDepartment");
const viewSalary = document.getElementById("viewSalary");
const exportBtn = document.getElementById("exportBtn");
const empName = document.getElementById("empName");
const department = document.getElementById("department");
const salary = document.getElementById("salary");
const addBtn = document.getElementById("addBtn");
const employeeTable = document.getElementById("employeeTable");
const search = document.getElementById("search");
const highestSalary = document.getElementById("highestSalary");
const lowestSalary = document.getElementById("lowestSalary");
const totalEmployees = document.getElementById("totalEmployees");
const totalSalary = document.getElementById("totalSalary");
const totalDepartments = document.getElementById("totalDepartments");
const averageSalary = document.getElementById("averageSalary");

let employees = JSON.parse(localStorage.getItem("employees")) || [];
let editId = null;

// Load Data
displayEmployees();

// Events
addBtn.addEventListener("click", addEmployee);
search.addEventListener("keyup", displayEmployees);
exportBtn.addEventListener("click", exportCSV);

// Add / Update Employee
function addEmployee() {

    if (
        empName.value.trim() === "" ||
        department.value === "" ||
        salary.value.trim() === ""
    ) {
        alert("Please fill all fields.");
        return;
    }

    if (Number(salary.value) < 10000) {
        alert("Salary should be at least ₹10,000");
        return;
    }

    if (editId === null) {

        employees.push({
            id: "EMP" + Date.now().toString().slice(-5),
            name: empName.value.trim(),
            department: department.value,
            salary: salary.value
        });

        alert("Employee Added Successfully");

    } else {

        const index = employees.findIndex(emp => emp.id === editId);

        employees[index] = {
            id: editId,
            name: empName.value.trim(),
            department: department.value,
            salary: salary.value
        };

        editId = null;
        addBtn.innerText = "Add Employee";

        alert("Employee Updated Successfully");
    }

    localStorage.setItem("employees", JSON.stringify(employees));

    empName.value = "";
    department.selectedIndex = 0;
    salary.value = "";

    displayEmployees();
}

// Display Employees
function displayEmployees() {

    employeeTable.innerHTML = "";

    const keyword = search.value.toLowerCase();

    const filtered = employees.filter(emp =>
        emp.name.toLowerCase().includes(keyword) ||
        emp.department.toLowerCase().includes(keyword) ||
        emp.id.toLowerCase().includes(keyword)
    );

    if (filtered.length === 0) {

        employeeTable.innerHTML = `
        <tr>
            <td colspan="5" style="text-align:center;padding:20px;">
                No Employees Found
            </td>
        </tr>`;

        updateDashboard();
        return;
    }

    filtered.forEach(emp => {

        employeeTable.innerHTML += `
        <tr>

            <td>${emp.id}</td>

            <td>${emp.name}</td>

            <td>${emp.department}</td>

            <td>₹${emp.salary}</td>

            <td>

                <button onclick="viewEmployee('${emp.id}')">
                    View
                </button>

                <button onclick="editEmployee('${emp.id}')">
                    Edit
                </button>

                <button class="delete-btn"
                onclick="deleteEmployee('${emp.id}')">
                    Delete
                </button>

            </td>

        </tr>
        `;
    });

    updateDashboard();
}

// Dashboard
function updateDashboard() {

    totalEmployees.innerText = employees.length;

    let total = 0;

    employees.forEach(emp => {
        total += Number(emp.salary);
    });

    totalSalary.innerText = "₹" + total;

    const departments = [...new Set(employees.map(emp => emp.department))];

    totalDepartments.innerText = departments.length;

    averageSalary.innerText =
        employees.length > 0
            ? "₹" + Math.round(total / employees.length)
            : "₹0";
            if (employees.length > 0) {

    const salaries = employees.map(emp => Number(emp.salary));

    highestSalary.innerText = "₹" + Math.max(...salaries);

    lowestSalary.innerText = "₹" + Math.min(...salaries);

} else {

    highestSalary.innerText = "₹0";

    lowestSalary.innerText = "₹0";
}
}

// Edit Employee
function editEmployee(id) {

    const emp = employees.find(emp => emp.id === id);

    if (!emp) return;

    empName.value = emp.name;
    department.value = emp.department;
    salary.value = emp.salary;

    editId = id;

    addBtn.innerText = "Update Employee";
}

// Delete Employee
function deleteEmployee(id) {

    if (confirm("Are you sure you want to delete this employee?")) {

        employees = employees.filter(emp => emp.id !== id);

        localStorage.setItem("employees", JSON.stringify(employees));

        displayEmployees();
    }
}

// View Employee
function viewEmployee(id){

    const emp = employees.find(emp => emp.id === id);

    if(!emp) return;

    viewId.innerText = emp.id;
    viewName.innerText = emp.name;
    viewDepartment.innerText = emp.department;
    viewSalary.innerText = emp.salary;

    modal.style.display = "flex";
}
close.onclick = function(){

    modal.style.display = "none";

}

window.onclick = function(event){

    if(event.target === modal){

        modal.style.display = "none";

    }

}
// Logout
document.getElementById("logoutBtn").addEventListener("click", function () {

    if (confirm("Do you want to logout?")) {

        localStorage.removeItem("isLoggedIn");

        window.location.href = "login.html";

    }

});

// Export CSV
function exportCSV() {

    if (employees.length === 0) {
        alert("No employees to export.");
        return;
    }

    let csv = "Employee ID,Name,Department,Salary\n";

    employees.forEach(emp => {
        csv += `${emp.id},${emp.name},${emp.department},${emp.salary}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });

    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "employees.csv";
    a.click();

    window.URL.revokeObjectURL(url);
}