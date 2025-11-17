// API Base URL
const API_BASE_URL = 'http://localhost:1000/api';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || { role: null };
let subjects = [];
let selectedSubjectId = 1; // Default to first subject
let students = []; // Global students array
let allAttendanceRecords = []; // Store all attendance records for filtering

// User database with proper IDs starting from 1
const users = {
    "Admin": { password: "admin123", role: "admin", id: 1, name: "Admin User" },
    "Teacher": { password: "teacher123", role: "teacher", id: 2, name: "Teacher User" },
    "Trinethra": { password: "24x55a3204", role: "student", id: 3, name: "Trinethra", section: "A", branch: "CSE" },
    "Siva": { password: "24x55a3205", role: "student", id: 4, name: "Siva", section: "A", branch: "CSE" },
    "Vinith": { password: "24x55a3212", role: "student", id: 5, name: "Vinith", section: "B", branch: "ECE" }
};

// // Simple headers function - NO AUTHENTICATION
// function getHeaders() {
//     return {
//         'Content-Type': 'application/json'
//     };
// }


function getHeaders() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};
    
    return {
        'Content-Type': 'application/json',
        'X-User-Id': currentUser.id || '',
        'X-User-Role': currentUser.role || '',
        'X-Request-Source': 'web-app'
    };
}

// Login function with username/password
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (!username || !password) {
        alert('Please enter both username and password');
        return;
    }
    
    // Check credentials against user database
    if (users[username] && users[username].password === password) {
        currentUser = {
            id: users[username].id,
            username: username,
            role: users[username].role,
            name: users[username].name,
            section: users[username].section,
            branch: users[username].branch
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showMainContent();
        
        console.log('Logged in as:', currentUser);
        
        // Load data based on role
        loadSubjects();
        loadStudents();
        
        if (currentUser.role === "admin") {
            loadAdminAttendance();
        } else if (currentUser.role === "student") {
            loadStudentAttendance();
        }
    } else {
        alert('Invalid username or password');
        document.getElementById('login-form').reset();
    }
}

// Show main content after login
function showMainContent() {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('main-content').style.display = 'block';
    document.querySelector('.logout-btn').style.display = 'inline-block';
    updateUI();
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = { role: null };
        localStorage.removeItem('currentUser');
        
        // Show login section, hide main content
        document.getElementById('login-section').style.display = 'block';
        document.getElementById('main-content').style.display = 'none';
        document.querySelector('.logout-btn').style.display = 'none';
        
        // Reset forms
        document.getElementById('login-form').reset();
        
        // Update UI status
        document.getElementById('user-status').textContent = 'Not Logged In';
        
        console.log('Logged out successfully');
    }
}

// Load subjects from API
function loadSubjects() {
    fetch(`${API_BASE_URL}/v1/subjects`, {
        headers: getHeaders()
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to fetch subjects');
        return response.json();
    })
    .then(data => {
        console.log('Subjects loaded:', data);
        subjects = data;
        updateSubjectSelector();
        updateStudentSubjectFilter();
    })
    .catch(error => {
        console.error('Error loading subjects:', error);
        // Create default subjects if API fails
        subjects = [
            { id: 1, name: "Mathematics", code: "MATH101" },
            { id: 2, name: "Physics", code: "PHY101" },
            { id: 3, name: "Chemistry", code: "CHEM101" },
            { id: 4, name: "Computer Science", code: "CS101" },
            { id: 5, name: "English", code: "ENG101" }
        ];
        updateSubjectSelector();
        updateStudentSubjectFilter();
    });
}

// Update subject selector in the UI
function updateSubjectSelector() {
    const subjectSelector = document.getElementById('subject-selector');
    if (!subjectSelector) return;
    
    subjectSelector.innerHTML = '';
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = `${subject.name} (${subject.code})`;
        subjectSelector.appendChild(option);
    });
    
    // Add change event listener
    subjectSelector.addEventListener('change', function() {
        selectedSubjectId = parseInt(this.value);
        console.log('Selected subject:', selectedSubjectId);
    });
}

// Update student subject filter
function updateStudentSubjectFilter() {
    const subjectFilter = document.getElementById('attendance-subject-filter');
    if (!subjectFilter) return;
    
    subjectFilter.innerHTML = '<option value="">All Subjects</option>';
    subjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.id;
        option.textContent = `${subject.name} (${subject.code})`;
        subjectFilter.appendChild(option);
    });
}

function updateUI() {
    const userStatus = document.getElementById("user-status");
    const submitBtn = document.getElementById("submit-attendance-btn");
    const adminSection = document.getElementById("admin-attendance");
    const studentForm = document.querySelector(".studentData");
    const studentAttendanceSection = document.getElementById("student-attendance");
    const subjectSelectorContainer = document.getElementById("subject-selector-container");
    const searchFilterSection = document.querySelector('.search-filter-section');
    
    if (currentUser.role) {
        userStatus.textContent = `Logged in as ${currentUser.role} (${currentUser.name})`;
        userStatus.className = `user-status ${currentUser.role}`;
        
        // Show/hide sections based on role
        if (searchFilterSection) {
            if (currentUser.role === "teacher" || currentUser.role === "admin") {
                searchFilterSection.style.display = "flex";
            } else {
                searchFilterSection.style.display = "none";
            }
        }
        
        // Show subject selector for teachers and admins
        if (subjectSelectorContainer) {
            if (currentUser.role === "teacher" || currentUser.role === "admin") {
                subjectSelectorContainer.style.display = "block";
            } else {
                subjectSelectorContainer.style.display = "none";
            }
        }
        
        if (currentUser.role === "teacher") {
            if (submitBtn) submitBtn.style.display = "inline-block";
            if (submitBtn) submitBtn.textContent = "Submit Attendance";
            if (adminSection) adminSection.classList.add("hidden");
            if (studentForm) studentForm.style.display = "none";
            if (studentAttendanceSection) studentAttendanceSection.classList.add("hidden");
        } else if (currentUser.role === "admin") {
            if (submitBtn) submitBtn.style.display = "inline-block";
            if (submitBtn) submitBtn.textContent = "Submit Attendance as Admin";
            if (adminSection) adminSection.classList.remove("hidden");
            if (studentForm) studentForm.style.display = "block";
            if (studentAttendanceSection) studentAttendanceSection.classList.add("hidden");
        } else if (currentUser.role === "student") {
            if (submitBtn) submitBtn.style.display = "none";
            if (adminSection) adminSection.classList.add("hidden");
            if (studentForm) studentForm.style.display = "none";
            if (studentAttendanceSection) studentAttendanceSection.classList.remove("hidden");
            if (searchFilterSection) searchFilterSection.style.display = "none";
        }
    } else {
        if (userStatus) {
            userStatus.textContent = "Not Logged In";
            userStatus.className = "user-status";
        }
        if (submitBtn) submitBtn.style.display = "none";
        if (adminSection) adminSection.classList.add("hidden");
        if (studentForm) studentForm.style.display = "none";
        if (studentAttendanceSection) studentAttendanceSection.classList.add("hidden");
        if (subjectSelectorContainer) {
            subjectSelectorContainer.style.display = "none";
        }
        if (searchFilterSection) {
            searchFilterSection.style.display = "none";
        }
    }
}

// Load students from API
function loadStudents() {
    fetch(`${API_BASE_URL}/v1/students`, {
        headers: getHeaders()
    })
    .then(response => {
        console.log('Response status:', response.status);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: Failed to fetch students`);
        }
        return response.json();
    })
    .then(studentsData => {
        console.log('Students loaded:', studentsData);
        students = studentsData; // Store globally
        displayStudents(studentsData);
    })
    .catch(error => {
        console.error('Error loading students:', error);
        // Create sample data if API fails
        const sampleStudents = [
            { id: 1, name: "Trinethra", phone: "1234567890", city: "Hyderabad", roll_no: "24x55a3204", section: "A", branch: "CSE" },
            { id: 2, name: "Siva", phone: "1234567891", city: "Hyderabad", roll_no: "24x55a3205", section: "A", branch: "CSE" },
            { id: 3, name: "Vinith", phone: "1234567892", city: "Hyderabad", roll_no: "24x55a3212", section: "B", branch: "ECE" },
            { id: 4, name: "Rahul", phone: "1234567893", city: "Hyderabad", roll_no: "24x55a3213", section: "C", branch: "EEE" },
            { id: 5, name: "Priya", phone: "1234567894", city: "Hyderabad", roll_no: "24x55a3214", section: "A", branch: "MECH" }
        ];
        students = sampleStudents;
        displayStudents(sampleStudents);
    });
}

// Load student's own attendance
function loadStudentAttendance() {
    if (currentUser.role !== "student") return;
    
    fetch(`${API_BASE_URL}/v1/attendance/student-name/${currentUser.name}`, {
        headers: getHeaders()
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to fetch attendance');
        return response.json();
    })
    .then(attendance => {
        console.log('Student attendance loaded:', attendance);
        allAttendanceRecords = attendance; // Store for filtering
        displayStudentAttendance(attendance);
        updateAttendanceStats(attendance);
    })
    .catch(error => {
        console.error('Error loading student attendance:', error);
        // Show sample data if API fails
        const sampleAttendance = [
            { id: 1, subject_name: "Mathematics", subject_code: "MATH101", subject_id: 1, marked_at: new Date().toISOString(), status: "present", marked_by_name: "Teacher User" },
            { id: 2, subject_name: "Physics", subject_code: "PHY101", subject_id: 2, marked_at: new Date(Date.now() - 86400000).toISOString(), status: "absent", marked_by_name: "Teacher User" },
            { id: 3, subject_name: "Chemistry", subject_code: "CHEM101", subject_id: 3, marked_at: new Date(Date.now() - 172800000).toISOString(), status: "late", marked_by_name: "Admin User" },
            { id: 4, subject_name: "Computer Science", subject_code: "CS101", subject_id: 4, marked_at: new Date(Date.now() - 259200000).toISOString(), status: "present", marked_by_name: "Teacher User" }
        ];
        allAttendanceRecords = sampleAttendance;
        displayStudentAttendance(sampleAttendance);
        updateAttendanceStats(sampleAttendance);
    });
}

// Update attendance statistics
function updateAttendanceStats(attendance) {
    const presentCount = attendance.filter(record => record.status === 'present').length;
    const absentCount = attendance.filter(record => record.status === 'absent').length;
    const lateCount = attendance.filter(record => record.status === 'late').length;
    const totalCount = attendance.length;
    
    document.getElementById('present-count').textContent = presentCount;
    document.getElementById('absent-count').textContent = absentCount;
    document.getElementById('late-count').textContent = lateCount;
    document.getElementById('total-count').textContent = totalCount;
}

// Filter student attendance
function filterStudentAttendance() {
    const subjectFilter = document.getElementById('attendance-subject-filter').value;
    const statusFilter = document.getElementById('attendance-status-filter').value;
    const dateFilter = document.getElementById('attendance-date-filter').value;
    
    let filteredAttendance = allAttendanceRecords;
    
    if (subjectFilter) {
        filteredAttendance = filteredAttendance.filter(record => record.subject_id == subjectFilter);
    }
    
    if (statusFilter) {
        filteredAttendance = filteredAttendance.filter(record => record.status === statusFilter);
    }
    
    if (dateFilter) {
        filteredAttendance = filteredAttendance.filter(record => {
            const recordDate = new Date(record.marked_at).toISOString().split('T')[0];
            return recordDate === dateFilter;
        });
    }
    
    displayStudentAttendance(filteredAttendance);
}

// Clear student filters
function clearStudentFilters() {
    document.getElementById('attendance-subject-filter').value = '';
    document.getElementById('attendance-status-filter').value = '';
    document.getElementById('attendance-date-filter').value = '';
    displayStudentAttendance(allAttendanceRecords);
    updateAttendanceStats(allAttendanceRecords);
}

// Load admin attendance records
function loadAdminAttendance() {
    if (currentUser.role !== "admin") return;
    
    fetch(`${API_BASE_URL}/v1/attendance`, {
        headers: getHeaders()
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to fetch attendance records');
        return response.json();
    })
    .then(attendance => {
        console.log('Admin attendance loaded:', attendance);
        displayAdminAttendance(attendance);
    })
    .catch(error => {
        console.error('Error loading admin attendance:', error);
    });
}

// Display student's attendance
function displayStudentAttendance(attendance) {
    const tbody = document.getElementById("student-attendance-tbody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (!attendance || attendance.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center;">No attendance records found</td></tr>`;
        return;
    }
    
    // Sort by date (newest first)
    attendance.sort((a, b) => new Date(b.marked_at) - new Date(a.marked_at));
    
    attendance.forEach((record, index) => {
        let row = `<tr>
            <td>${index + 1}</td>
            <td>${record.subject_name || 'N/A'} (${record.subject_code || 'N/A'})</td>
            <td>${new Date(record.marked_at || record.date).toLocaleDateString()}</td>
            <td><span class="status-badge ${record.status}">${record.status ? record.status.charAt(0).toUpperCase() + record.status.slice(1) : 'N/A'}</span></td>
            <td>${record.marked_by_name || record.recorded_by || 'N/A'}</td>
            <td>${new Date(record.marked_at || record.recorded_at).toLocaleTimeString()}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Display admin attendance records
function displayAdminAttendance(attendance) {
    const tbody = document.getElementById("admin-attendance-tbody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (!attendance || attendance.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align: center;">No attendance records found</td></tr>`;
        return;
    }
    
    attendance.forEach((record, index) => {
        let row = `<tr>
            <td>${record.id || index + 1}</td>
            <td>${record.student_name || 'N/A'}</td>
            <td>${record.roll_no || 'N/A'}</td>
            <td>${record.section || 'N/A'}</td>
            <td>${record.branch || 'N/A'}</td>
            <td>${record.subject_name || 'N/A'} (${record.subject_code || 'N/A'})</td>
            <td><span class="status-badge ${record.status}">${record.status ? record.status.charAt(0).toUpperCase() + record.status.slice(1) : 'N/A'}</span></td>
            <td>${new Date(record.marked_at || record.date).toLocaleDateString()}</td>
            <td>${record.marked_by_name || record.recorded_by || 'N/A'}</td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Search and filter students
function searchStudents() {
    const searchTerm = document.getElementById("searchInput").value.toLowerCase();
    const sectionFilter = document.getElementById("section-filter").value;
    const branchFilter = document.getElementById("branch-filter").value;
    
    let filteredStudents = students;
    
    if (searchTerm) {
        filteredStudents = filteredStudents.filter(student => 
            student.name.toLowerCase().includes(searchTerm) ||
            (student.roll_no && student.roll_no.toLowerCase().includes(searchTerm)) ||
            (student.branch && student.branch.toLowerCase().includes(searchTerm))
        );
    }
    
    if (sectionFilter) {
        filteredStudents = filteredStudents.filter(student => student.section === sectionFilter);
    }
    
    if (branchFilter) {
        filteredStudents = filteredStudents.filter(student => student.branch === branchFilter);
    }
    
    displayStudents(filteredStudents);
}

// Clear filters
function clearFilters() {
    document.getElementById("searchInput").value = '';
    document.getElementById("section-filter").value = '';
    document.getElementById("branch-filter").value = '';
    displayStudents(students);
}

// Add student via API
document.getElementById("form1")?.addEventListener("submit", function (e) {
    e.preventDefault();
    
    if (currentUser.role !== 'admin') {
        alert('Only admins can add students');
        return;
    }
    
    const student = {
        name: document.getElementById("name").value,
        phone: document.getElementById("number").value,
        city: document.getElementById("city").value,
        roll_no: document.getElementById("rollNo").value,
        section: document.getElementById("Section").value,
        branch: document.getElementById("Branch").value
    };

    // Validate required fields
    if (!student.name || !student.roll_no || !student.section || !student.branch) {
        alert('Name, Roll No, Section, and Branch are required fields');
        return;
    }

    fetch(`${API_BASE_URL}/v1/students`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(student)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || 'Failed to add student');
            });
        }
        return response.json();
    })
    .then(data => {
        alert('Student added successfully!');
        this.reset();
        loadStudents();
    })
    .catch(error => {
        console.error('Add student error:', error);
        // Add to local array if API fails
        student.id = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
        students.push(student);
        displayStudents(students);
        alert('Student added locally (API unavailable)');
        this.reset();
    });
});

// Display students in main table
function displayStudents(students) {
    let tbody = document.getElementById("tbody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (!students || students.length === 0) {
        tbody.innerHTML = `<tr><td colspan="11" style="text-align: center;">No students found</td></tr>`;
        return;
    }
    
    students.forEach((student, index) => {
        let attendanceCell = '';
        
        if (currentUser.role === "teacher" || currentUser.role === "admin") {
            attendanceCell = `
                <select class="attendance-select" data-id="${student.id}">
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                </select>
            `;
        } else {
            attendanceCell = '<span>-</span>';
        }
        
        let actionButtons = '';
        if (currentUser.role === 'admin') {
            actionButtons = `
                <button class="edit-btn" data-id="${student.id}">Edit</button>
                <button class="delete-btn" data-id="${student.id}">Delete</button>
            `;
        } else {
            actionButtons = '<span>-</span>';
        }
        
        let row = `<tr>
            <td>${index + 1}</td>
            <td>${student.name}</td>
            <td>${student.phone || 'N/A'}</td>
            <td>${student.city || 'N/A'}</td>
            <td>${student.roll_no}</td>
            <td>${student.section || 'N/A'}</td>
            <td>${student.branch || 'N/A'}</td>
            <td>${new Date().toISOString().split("T")[0]}</td>
            <td>${subjects.length > 0 ? subjects[0].name : 'N/A'}</td>
            <td>${attendanceCell}</td>
            <td class="td6">${actionButtons}</td>
        </tr>`;
        tbody.innerHTML += row;
    });

    // Add event listeners
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => editStudent(e.target.dataset.id));
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => deleteStudent(e.target.dataset.id));
    });
    
    // Load today's attendance for admin view
    if (currentUser.role === 'admin') {
        loadTodayAttendanceForAdmin();
    }
}

// Load today's attendance for admin view
function loadTodayAttendanceForAdmin() {
    fetch(`${API_BASE_URL}/v1/attendance/today`, {
        headers: getHeaders()
    })
    .then(response => {
        if (!response.ok) throw new Error('Failed to fetch today\'s attendance');
        return response.json();
    })
    .then(attendance => {
        // Pre-select attendance statuses based on today's records
        attendance.forEach(record => {
            const select = document.querySelector(`.attendance-select[data-id="${record.student_id}"]`);
            if (select) {
                select.value = record.status;
            }
        });
    })
    .catch(error => {
        console.error('Error loading today\'s attendance:', error);
    });
}

// Submit attendance
document.getElementById("submit-attendance-btn")?.addEventListener("click", function() {
    if (!currentUser.role || (currentUser.role !== "teacher" && currentUser.role !== "admin")) {
        alert('You must be logged in as a teacher or admin to submit attendance');
        return;
    }
    
    const attendanceRecords = [];
    const selects = document.querySelectorAll('.attendance-select');
    
    if (selects.length === 0) {
        alert('No students found to mark attendance');
        return;
    }
    
    selects.forEach(select => {
        const studentId = select.dataset.id;
        const status = select.value;
        
        attendanceRecords.push({
            student_id: parseInt(studentId),
            subject_id: selectedSubjectId,
            status: status,
            marked_by: currentUser.id
        });
    });
    
    console.log('Submitting attendance:', attendanceRecords);
    
    fetch(`${API_BASE_URL}/v1/attendance`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(attendanceRecords)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || 'Failed to submit attendance');
            });
        }
        return response.json();
    })
    .then(data => {
        alert('Attendance submitted successfully!');
        console.log('Attendance response:', data);
        
        // Reload data after submission
        if (currentUser.role === "admin") {
            loadAdminAttendance();
            loadTodayAttendanceForAdmin();
        }
    })
    .catch(error => {
        console.error('Submit attendance error:', error);
        alert('Failed to submit attendance: ' + error.message);
    });
});

// Edit student
function editStudent(id) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can edit students');
        return;
    }
    
    const student = students.find(s => s.id == id);
    if (!student) {
        alert('Student not found');
        return;
    }
    
    // Check if modal elements exist
    const editModal = document.getElementById("edit-student-modal");
    
    if (editModal) {
        document.getElementById("edit-name").value = student.name;
        document.getElementById("edit-number").value = student.phone || '';
        document.getElementById("edit-city").value = student.city || '';
        document.getElementById("edit-rollNo").value = student.roll_no;
        document.getElementById("edit-Section").value = student.section || '';
        document.getElementById("edit-Branch").value = student.branch || '';
        
        document.getElementById("edit-student-id").value = student.id;
        document.getElementById("edit-student-modal").style.display = "block";
    }
}

// Update student via modal form
document.getElementById("edit-form")?.addEventListener("submit", function(e) {
    e.preventDefault();
    
    const id = document.getElementById("edit-student-id").value;
    const student = {
        name: document.getElementById("edit-name").value,
        phone: document.getElementById("edit-number").value,
        city: document.getElementById("edit-city").value,
        roll_no: document.getElementById("edit-rollNo").value,
        section: document.getElementById("edit-Section").value,
        branch: document.getElementById("edit-Branch").value
    };
    
    fetch(`${API_BASE_URL}/v1/students/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(student)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || 'Failed to update student');
            });
        }
        return response.json();
    })
    .then(data => {
        alert('Student updated successfully!');
        document.getElementById("edit-student-modal").style.display = "none";
        loadStudents();
    })
    .catch(error => {
        console.error('Update student error:', error);
        alert('Failed to update student: ' + error.message);
    });
});

// Delete student
function deleteStudent(id) {
    if (currentUser.role !== 'admin') {
        alert('Only admins can delete students');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }
    
    fetch(`${API_BASE_URL}/v1/students/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || 'Failed to delete student');
            });
        }
        return response.json();
    })
    .then(data => {
        alert('Student deleted successfully!');
        loadStudents();
        if (currentUser.role === "admin") loadAdminAttendance();
    })
    .catch(error => {
        console.error('Delete student error:', error);
        alert('Failed to delete student: ' + error.message);
    });
}

// Close edit modal
document.querySelector(".close")?.addEventListener("click", function() {
    document.getElementById("edit-student-modal").style.display = "none";
});

// Toggle password visibility
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Initialize the application
document.addEventListener("DOMContentLoaded", function() {
    // Setup login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Setup search and filter events
    document.getElementById('searchInput')?.addEventListener('input', searchStudents);
    document.getElementById('section-filter')?.addEventListener('change', searchStudents);
    document.getElementById('branch-filter')?.addEventListener('change', searchStudents);
    
    // Setup student attendance filters
    document.getElementById('attendance-subject-filter')?.addEventListener('change', filterStudentAttendance);
    document.getElementById('attendance-status-filter')?.addEventListener('change', filterStudentAttendance);
    document.getElementById('attendance-date-filter')?.addEventListener('change', filterStudentAttendance);
    
    // Check if user is already logged in
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || { role: null };
    
    console.log('Current user on load:', currentUser);
    
    if (currentUser.role) {
        showMainContent();
    } else {
        // Show login section by default
        document.getElementById('login-section').style.display = 'block';
        document.getElementById('main-content').style.display = 'none';
    }
    
    updateUI();
    
    // Load data if user is logged in
    if (currentUser.role) {
        loadStudents();
        loadSubjects();
        
        if (currentUser.role === "admin") {
            loadAdminAttendance();
        } else if (currentUser.role === "student") {
            loadStudentAttendance();
        }
    }
});









 function formatNumber(input) {
            // Remove all non-digit characters
            let value = input.value.replace(/\D/g, '');
            
            // Limit to 10 digits (Indian phone numbers)
            if (value.length > 10) {
                value = value.substring(0, 10);
            }
            
            // Format based on the number of digits
            if (value.length === 0) {
                input.value = '';
            } else if (value.length <= 5) {
                input.value = value;
            } else {
                input.value = `${value.slice(0, 5)} ${value.slice(5)}`;
            }
            
            // Update validation classes
            if (value.length === 10) {
                input.classList.remove('invalid');
                input.classList.add('valid');
            } else if (value.length > 0) {
                input.classList.remove('valid');
                input.classList.add('invalid');
            } else {
                input.classList.remove('valid', 'invalid');
            }
        }
        
        // Add event listener for when the page loads
        document.addEventListener('DOMContentLoaded', function() {
            const input = document.getElementById('number');
            
            // Focus on the input for better UX
            input.focus();
        });

