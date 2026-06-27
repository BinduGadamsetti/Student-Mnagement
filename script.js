// ============================================
// STUDENT MANAGEMENT DASHBOARD - JAVASCRIPT
// ============================================

// ============================================
// GLOBAL VARIABLES
// ============================================

const STUDENTS_KEY = 'studentManagementDB';
const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'BCA', 'MCA', 'MBA'];

let students = [];
let currentEditingId = null;
let searchTerm = '';
let filterDepartment = '';

// ============================================
// DOM ELEMENTS
// ============================================

const elements = {
    // Navigation
    sidebarNavLinks: document.querySelectorAll('.nav-link'),
    sections: document.querySelectorAll('.section'),
    pageTitle: document.querySelector('.page-title'),
    
    // Statistics
    totalStudentsEl: document.getElementById('totalStudents'),
    passStudentsEl: document.getElementById('passStudents'),
    failStudentsEl: document.getElementById('failStudents'),
    totalDepartmentsEl: document.getElementById('totalDepartments'),
    
    // Modal & Form
    studentFormModal: document.getElementById('studentFormModal'),
    studentForm: document.getElementById('studentForm'),
    formTitle: document.getElementById('formTitle'),
    submitBtn: document.getElementById('submitBtn'),
    updateBtn: document.getElementById('updateBtn'),
    addStudentBtn: document.getElementById('addStudentBtn'),
    closeFormBtn: document.getElementById('closeFormBtn'),
    resetBtn: document.getElementById('resetBtn'),
    
    // Form Inputs
    studentIdInput: document.getElementById('studentId'),
    studentNameInput: document.getElementById('studentName'),
    studentAgeInput: document.getElementById('studentAge'),
    studentGenderInput: document.getElementById('studentGender'),
    studentDepartmentInput: document.getElementById('studentDepartment'),
    studentEmailInput: document.getElementById('studentEmail'),
    studentPhoneInput: document.getElementById('studentPhone'),
    studentMarksInput: document.getElementById('studentMarks'),
    
    // Table & Search
    studentsTableBody: document.getElementById('studentsTableBody'),
    searchInput: document.getElementById('searchInput'),
    departmentFilter: document.getElementById('departmentFilter'),
    
    // Modals
    confirmationModal: document.getElementById('confirmationModal'),
    confirmBtn: document.getElementById('confirmBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    confirmationText: document.getElementById('confirmationText'),
    
    // Toast
    toast: document.getElementById('toast'),
    
    // Settings
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    fileInput: document.getElementById('fileInput'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    
    // Sidebar & Mobile
    sidebar: document.querySelector('.sidebar'),
    toggleSidebar: document.getElementById('toggleSidebar'),
    mobileMenuToggle: document.getElementById('mobileMenuToggle'),
    
    // Loading
    loadingAnimation: document.getElementById('loadingAnimation'),
    
    // Current Date
    currentDate: document.getElementById('currentDate'),
};

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    setupEventListeners();
    updateCurrentDate();
    updateStatistics();
    renderStudents();
    hideLoadingAnimation();
});

function hideLoadingAnimation() {
    setTimeout(() => {
        elements.loadingAnimation.style.display = 'none';
    }, 2500);
}

// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {
    // Navigation
    elements.sidebarNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            handleNavigation(link);
        });
    });

    // Modal & Form
    elements.addStudentBtn.addEventListener('click', openAddStudentForm);
    elements.closeFormBtn.addEventListener('click', closeStudentForm);
    elements.studentForm.addEventListener('submit', handleFormSubmit);
    elements.submitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (validateForm()) {
            addStudent();
        }
    });
    elements.updateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (validateForm()) {
            updateStudent();
        }
    });
    elements.resetBtn.addEventListener('click', resetForm);

    // Search & Filter
    elements.searchInput.addEventListener('input', handleSearch);
    elements.departmentFilter.addEventListener('change', handleDepartmentFilter);

    // Modal Controls
    elements.confirmBtn.addEventListener('click', confirmDelete);
    elements.cancelBtn.addEventListener('click', closeConfirmationModal);
    
    // Settings
    elements.exportBtn.addEventListener('click', exportData);
    elements.importBtn.addEventListener('click', () => {
        elements.fileInput.click();
    });
    elements.fileInput.addEventListener('change', importData);
    elements.clearAllBtn.addEventListener('click', clearAllData);

    // Sidebar
    elements.toggleSidebar.addEventListener('click', toggleSidebarCollapse);
    elements.mobileMenuToggle.addEventListener('click', toggleMobileSidebar);

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === elements.studentFormModal) {
            closeStudentForm();
        }
        if (e.target === elements.confirmationModal) {
            closeConfirmationModal();
        }
    });
}

// ============================================
// NAVIGATION
// ============================================

function handleNavigation(link) {
    // Remove active class from all links
    elements.sidebarNavLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');

    // Get section name
    const sectionName = link.getAttribute('data-section');
    
    // Update page title
    updatePageTitle(sectionName);

    // Show active section
    elements.sections.forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionName).classList.add('active');

    // Close mobile sidebar
    if (window.innerWidth <= 768) {
        elements.sidebar.classList.remove('active');
    }
}

function updatePageTitle(sectionName) {
    const titles = {
        'dashboard': 'Dashboard',
        'students': 'Student Management',
        'reports': 'Reports',
        'settings': 'Settings'
    };
    elements.pageTitle.textContent = titles[sectionName] || 'Dashboard';
}

// ============================================
// SIDEBAR CONTROLS
// ============================================

function toggleSidebarCollapse() {
    elements.sidebar.style.width = elements.sidebar.style.width === '70px' ? '260px' : '70px';
}

function toggleMobileSidebar() {
    elements.sidebar.classList.toggle('active');
}

// ============================================
// FORM MANAGEMENT
// ============================================

function openAddStudentForm() {
    currentEditingId = null;
    resetForm();
    elements.formTitle.textContent = 'Add New Student';
    elements.submitBtn.style.display = 'inline-flex';
    elements.updateBtn.style.display = 'none';
    elements.studentIdInput.disabled = false;
    elements.studentFormModal.classList.add('active');
}

function closeStudentForm() {
    elements.studentFormModal.classList.remove('active');
    resetForm();
    currentEditingId = null;
}

function resetForm() {
    elements.studentForm.reset();
    clearAllErrors();
    currentEditingId = null;
}

function clearAllErrors() {
    document.querySelectorAll('.error-message').forEach(msg => {
        msg.classList.remove('show');
    });
}

function handleFormSubmit(e) {
    e.preventDefault();
}

// ============================================
// VALIDATION
// ============================================

function validateForm() {
    clearAllErrors();
    let isValid = true;

    // Student ID Validation
    const studentId = elements.studentIdInput.value.trim();
    if (!studentId) {
        showError('studentIdError', 'Student ID is required');
        isValid = false;
    } else if (!currentEditingId && students.some(s => s.id === studentId)) {
        showError('studentIdError', 'Student ID already exists');
        isValid = false;
    }

    // Name Validation
    const studentName = elements.studentNameInput.value.trim();
    if (!studentName) {
        showError('studentNameError', 'Student Name is required');
        isValid = false;
    }

    // Age Validation
    const studentAge = parseInt(elements.studentAgeInput.value);
    if (!elements.studentAgeInput.value) {
        showError('studentAgeError', 'Age is required');
        isValid = false;
    } else if (studentAge <= 15) {
        showError('studentAgeError', 'Age must be greater than 15');
        isValid = false;
    }

    // Gender Validation
    const studentGender = elements.studentGenderInput.value;
    if (!studentGender) {
        showError('studentGenderError', 'Please select a gender');
        isValid = false;
    }

    // Department Validation
    const studentDepartment = elements.studentDepartmentInput.value;
    if (!studentDepartment) {
        showError('studentDepartmentError', 'Please select a department');
        isValid = false;
    }

    // Email Validation
    const studentEmail = elements.studentEmailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!studentEmail) {
        showError('studentEmailError', 'Email is required');
        isValid = false;
    } else if (!emailRegex.test(studentEmail)) {
        showError('studentEmailError', 'Please enter a valid email');
        isValid = false;
    }

    // Phone Validation
    const studentPhone = elements.studentPhoneInput.value.trim();
    const phoneRegex = /^\d{10}$/;
    if (!studentPhone) {
        showError('studentPhoneError', 'Phone number is required');
        isValid = false;
    } else if (!phoneRegex.test(studentPhone)) {
        showError('studentPhoneError', 'Phone number must be 10 digits');
        isValid = false;
    }

    // Marks Validation
    const studentMarks = parseInt(elements.studentMarksInput.value);
    if (elements.studentMarksInput.value === '') {
        showError('studentMarksError', 'Marks is required');
        isValid = false;
    } else if (studentMarks < 0 || studentMarks > 100) {
        showError('studentMarksError', 'Marks must be between 0 and 100');
        isValid = false;
    }

    return isValid;
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add('show');
    }
}

// ============================================
// CRUD OPERATIONS
// ============================================

function addStudent() {
    const newStudent = {
        id: elements.studentIdInput.value.trim(),
        name: elements.studentNameInput.value.trim(),
        age: parseInt(elements.studentAgeInput.value),
        gender: elements.studentGenderInput.value,
        department: elements.studentDepartmentInput.value,
        email: elements.studentEmailInput.value.trim(),
        phone: elements.studentPhoneInput.value.trim(),
        marks: parseInt(elements.studentMarksInput.value)
    };

    students.push(newStudent);
    saveStudents();
    updateStatistics();
    renderStudents();
    closeStudentForm();
    showToast('Student added successfully!', 'success');
}

function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    currentEditingId = id;
    elements.studentIdInput.value = student.id;
    elements.studentNameInput.value = student.name;
    elements.studentAgeInput.value = student.age;
    elements.studentGenderInput.value = student.gender;
    elements.studentDepartmentInput.value = student.department;
    elements.studentEmailInput.value = student.email;
    elements.studentPhoneInput.value = student.phone;
    elements.studentMarksInput.value = student.marks;

    elements.formTitle.textContent = 'Edit Student';
    elements.submitBtn.style.display = 'none';
    elements.updateBtn.style.display = 'inline-flex';
    elements.studentIdInput.disabled = true;

    elements.studentFormModal.classList.add('active');
}

function updateStudent() {
    if (!currentEditingId) return;

    const studentIndex = students.findIndex(s => s.id === currentEditingId);
    if (studentIndex === -1) return;

    students[studentIndex] = {
        id: currentEditingId,
        name: elements.studentNameInput.value.trim(),
        age: parseInt(elements.studentAgeInput.value),
        gender: elements.studentGenderInput.value,
        department: elements.studentDepartmentInput.value,
        email: elements.studentEmailInput.value.trim(),
        phone: elements.studentPhoneInput.value.trim(),
        marks: parseInt(elements.studentMarksInput.value)
    };

    saveStudents();
    updateStatistics();
    renderStudents();
    closeStudentForm();
    showToast('Student updated successfully!', 'success');
}

function deleteStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    elements.confirmationText.textContent = `Are you sure you want to delete ${student.name}? This action cannot be undone.`;
    elements.confirmBtn.dataset.studentId = id;
    elements.confirmationModal.classList.add('active');
}

function confirmDelete() {
    const id = elements.confirmBtn.dataset.studentId;
    const studentIndex = students.findIndex(s => s.id === id);
    
    if (studentIndex !== -1) {
        const studentName = students[studentIndex].name;
        students.splice(studentIndex, 1);
        saveStudents();
        updateStatistics();
        renderStudents();
        showToast(`${studentName} deleted successfully!`, 'success');
    }

    closeConfirmationModal();
}

function closeConfirmationModal() {
    elements.confirmationModal.classList.remove('active');
}

// ============================================
// SEARCH & FILTER
// ============================================

function handleSearch(e) {
    searchTerm = e.target.value.toLowerCase();
    renderStudents();
}

function handleDepartmentFilter(e) {
    filterDepartment = e.target.value;
    renderStudents();
}

function getFilteredStudents() {
    return students.filter(student => {
        const matchesSearch = searchTerm === '' || 
            student.name.toLowerCase().includes(searchTerm) ||
            student.id.toLowerCase().includes(searchTerm);
        
        const matchesDepartment = filterDepartment === '' || 
            student.department === filterDepartment;

        return matchesSearch && matchesDepartment;
    });
}

// ============================================
// RENDERING
// ============================================

function renderStudents() {
    const filteredStudents = getFilteredStudents();
    
    if (filteredStudents.length === 0) {
        elements.studentsTableBody.innerHTML = `
            <tr class="empty-message">
                <td colspan="10">
                    <i class="fas fa-inbox"></i>
                    <p>No students found. Try adjusting your search or filters.</p>
                </td>
            </tr>
        `;
        return;
    }

    elements.studentsTableBody.innerHTML = filteredStudents.map(student => {
        const status = student.marks >= 35 ? 'Pass' : 'Fail';
        const statusClass = status === 'Pass' ? 'status-pass' : 'status-fail';

        return `
            <tr>
                <td>${escapeHtml(student.id)}</td>
                <td>${escapeHtml(student.name)}</td>
                <td>${student.age}</td>
                <td>${student.gender}</td>
                <td>${student.department}</td>
                <td>${escapeHtml(student.email)}</td>
                <td>${student.phone}</td>
                <td>${student.marks}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn edit" onclick="editStudent('${student.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="action-btn delete" onclick="deleteStudent('${student.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// ============================================
// STATISTICS
// ============================================

function updateStatistics() {
    const totalStudents = students.length;
    const passStudents = students.filter(s => s.marks >= 35).length;
    const failStudents = students.filter(s => s.marks < 35).length;
    const uniqueDepartments = new Set(students.map(s => s.department)).size;

    elements.totalStudentsEl.textContent = totalStudents;
    elements.passStudentsEl.textContent = passStudents;
    elements.failStudentsEl.textContent = failStudents;
    elements.totalDepartmentsEl.textContent = uniqueDepartments;
}

// ============================================
// DATE MANAGEMENT
// ============================================

function updateCurrentDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    elements.currentDate.textContent = today.toLocaleDateString('en-US', options);
}

// ============================================
// LOCAL STORAGE MANAGEMENT
// ============================================

function saveStudents() {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
}

function loadStudents() {
    const data = localStorage.getItem(STUDENTS_KEY);
    students = data ? JSON.parse(data) : [];
}

// ============================================
// DATA EXPORT/IMPORT
// ============================================

function exportData() {
    if (students.length === 0) {
        showToast('No students to export!', 'warning');
        return;
    }

    const dataToExport = {
        exportDate: new Date().toISOString(),
        totalRecords: students.length,
        students: students
    };

    const jsonString = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Data exported successfully!', 'success');
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            if (!data.students || !Array.isArray(data.students)) {
                throw new Error('Invalid file format');
            }

            // Validate student objects
            const validStudents = data.students.filter(student => 
                student.id && student.name && student.age && 
                student.gender && student.department && 
                student.email && student.phone && 
                student.marks !== undefined
            );

            if (validStudents.length === 0) {
                throw new Error('No valid student records found');
            }

            students = validStudents;
            saveStudents();
            updateStatistics();
            renderStudents();
            
            showToast(`Imported ${validStudents.length} student records!`, 'success');
        } catch (error) {
            showToast('Error importing file: ' + error.message, 'error');
        }
    };

    reader.readAsText(file);
    
    // Reset file input
    elements.fileInput.value = '';
}

function clearAllData() {
    if (students.length === 0) {
        showToast('No data to clear!', 'warning');
        return;
    }

    elements.confirmationText.textContent = `Are you sure you want to delete all ${students.length} student records? This action cannot be undone.`;
    elements.confirmBtn.textContent = 'Clear All';
    elements.confirmBtn.classList.add('btn-danger');
    elements.confirmBtn.dataset.clearAll = 'true';
    elements.confirmationModal.classList.add('active');
}

// Override confirmDelete for clearAll
const originalConfirmDelete = confirmDelete;
document.getElementById('confirmBtn').addEventListener('click', function(e) {
    if (this.dataset.clearAll === 'true') {
        students = [];
        saveStudents();
        updateStatistics();
        renderStudents();
        showToast('All data cleared successfully!', 'success');
        this.textContent = 'Delete';
        this.classList.remove('btn-danger');
        this.dataset.clearAll = 'false';
        closeConfirmationModal();
    }
});

// ============================================
// TOAST NOTIFICATIONS
// ============================================

function showToast(message, type = 'info') {
    elements.toast.textContent = message;
    elements.toast.className = `toast show ${type}`;

    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// RESPONSIVE BEHAVIOR
// ============================================

window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        elements.sidebar.classList.remove('active');
    }
});

// Add some smooth animations
window.addEventListener('load', () => {
    document.querySelectorAll('.stat-card').forEach((card, index) => {
        card.style.animation = `fadeInDown 0.3s ease ${index * 0.1}s forwards`;
        card.style.opacity = '0';
    });
});
