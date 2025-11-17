// index.js - Simplified login
document.querySelector("#form").addEventListener("submit", submitFun);

function submitFun(elme) {
    elme.preventDefault();
    const username = document.querySelector("#name").value;
    const password = document.querySelector("#password").value;

    // Simple client-side validation
    const users = {
        "Admin": { password: "admin123", role: "admin" },
        "Teacher": { password: "teacher123", role: "teacher" },
        "Trinethra": { password: "24x55a3204", role: "student" },
        "Siva": { password: "24x55a3205", role: "student" },
        "Vinith": { password: "24x55a3212", role: "student" }
    };

    if (users[username] && users[username].password === password) {
        const user = {
            username: username,
            role: users[username].role,
            name: username
        };
        
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = "student.html";
    } else {
        alert("Invalid username or password");
        document.querySelector("#form").reset();
    }
}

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