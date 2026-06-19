// Shared page logic for landing, authentication, and dashboard behavior
const defaultUsers = [
  { name: 'Demo User', email: 'demo@authhub.com', password: 'DemoPass123' }
];

function getUsers() {
  const stored = localStorage.getItem('authUsers');
  if (!stored) {
    localStorage.setItem('authUsers', JSON.stringify(defaultUsers));
    return [...defaultUsers];
  }
  try {
    return JSON.parse(stored) || [];
  } catch {
    return [...defaultUsers];
  }
}

function setUsers(users) {
  localStorage.setItem('authUsers', JSON.stringify(users));
}

function setActiveUser(user) {
  localStorage.setItem('authActiveUser', JSON.stringify(user));
}

function getActiveUser() {
  const user = localStorage.getItem('authActiveUser');
  return user ? JSON.parse(user) : null;
}

function clearActiveUser() {
  localStorage.removeItem('authActiveUser');
}

function showMessage(element, message, isSuccess = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('form-success', isSuccess);
  element.classList.toggle('form-alert', !isSuccess);
}

function isEmailValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function initLandingPage() {
  const navToggle = document.querySelector('.nav-toggle');
  if (navToggle) {
    navToggle.addEventListener('click', () => {
      document.body.classList.toggle('nav-open');
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const targetId = anchor.getAttribute('href');
      if (targetId.length > 1) {
        event.preventDefault();
        const target = document.querySelector(targetId);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        document.body.classList.remove('nav-open');
      }
    });
  });
}

function initLoginPage() {
  const form = document.getElementById('login-form');
  const message = document.getElementById('login-message');
  const remembered = document.getElementById('remember-me');

  form?.addEventListener('submit', event => {
    event.preventDefault();
    showMessage(message, '');

    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value.trim();

    if (!email || !isEmailValid(email)) {
      showMessage(message, 'Please enter a valid email address.');
      return;
    }

    if (!password) {
      showMessage(message, 'Please enter your password.');
      return;
    }

    const users = getUsers();
    const user = users.find(item => item.email.toLowerCase() === email);

    if (!user || user.password !== password) {
      showMessage(message, 'Email or password is incorrect.');
      return;
    }

    setActiveUser({ name: user.name, email: user.email, remember: remembered.checked });
    form.classList.add('loading');

    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 900);
  });
}

function initRegisterPage() {
  const form = document.getElementById('register-form');
  const message = document.getElementById('register-message');

  form?.addEventListener('submit', event => {
    event.preventDefault();
    showMessage(message, '');

    const name = form.fullName.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value.trim();
    const confirm = form.confirmPassword.value.trim();
    const terms = form.terms.checked;

    if (name.length < 2) {
      showMessage(message, 'Enter your full name.');
      return;
    }

    if (!email || !isEmailValid(email)) {
      showMessage(message, 'Enter a valid email address.');
      return;
    }

    if (password.length < 8) {
      showMessage(message, 'Password should be at least 8 characters long.');
      return;
    }

    if (password !== confirm) {
      showMessage(message, 'Passwords do not match.');
      return;
    }

    if (!terms) {
      showMessage(message, 'Please accept the terms and conditions.');
      return;
    }

    const users = getUsers();
    if (users.some(item => item.email.toLowerCase() === email)) {
      showMessage(message, 'A user with this email already exists.');
      return;
    }

    users.push({ name, email, password });
    setUsers(users);
    showMessage(message, 'Account created successfully! Redirecting to login...', true);
    form.classList.add('loading');

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1100);
  });
}

function initDashboardPage() {
  const activeUser = getActiveUser();
  if (!activeUser) {
    window.location.replace('index.html');
    return;
  }

  const userName = document.getElementById('dashboard-user-name');
  const totalUsers = document.getElementById('dashboard-total-users');
  const revenueValue = document.getElementById('dashboard-revenue');
  const ordersValue = document.getElementById('dashboard-orders');
  const tasksValue = document.getElementById('dashboard-tasks');
  const logoutButton = document.getElementById('logout-button');

  userName.textContent = activeUser.name;
  const users = getUsers();
  totalUsers.textContent = users.length;
  revenueValue.textContent = '$12,840';
  ordersValue.textContent = '142';
  tasksValue.textContent = '8';

  logoutButton?.addEventListener('click', () => {
    clearActiveUser();
    window.location.href = 'index.html';
  });
}

function initPasswordToggles() {
  document.querySelectorAll('.toggle-password').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const input = toggle.closest('.password-field')?.querySelector('input');
      if (!input) return;
      const visible = input.type === 'text';
      input.type = visible ? 'password' : 'text';
      toggle.textContent = visible ? 'Show' : 'Hide';
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  initPasswordToggles();

  if (page === 'landing') {
    initLandingPage();
  }

  if (page === 'login') {
    initLoginPage();
  }

  if (page === 'register') {
    initRegisterPage();
  }

  if (page === 'dashboard') {
    initDashboardPage();
  }
});
