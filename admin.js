// admin.js — логика админки

// ===== ПРОВЕРКА ПАРОЛЯ =====
let isLoggedIn = false;

const ADMIN_CREDENTIALS = {
    login: 'admin',
    password: 'studio2026'
};

function checkAuth() {
    // Если мы на странице админки и не залогинены — показываем форму входа
    if (window.location.hash === '#/admin' && !isLoggedIn) {
        document.getElementById('loginOverlay').classList.remove('hidden');
        document.getElementById('adminApp').style.display = 'none';
        return false;
    }
    // Если залогинены — показываем админку
    if (isLoggedIn) {
        document.getElementById('loginOverlay').classList.add('hidden');
        document.getElementById('adminApp').style.display = 'flex';
        return true;
    }
    // Если на главной — ничего не делаем
    return true;
}

function adminLogin(e) {
    e.preventDefault();
    const login = document.getElementById('loginInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();
    const errorEl = document.getElementById('loginError');

    if (login === ADMIN_CREDENTIALS.login && password === ADMIN_CREDENTIALS.password) {
        isLoggedIn = true;
        errorEl.style.display = 'none';
        document.getElementById('loginOverlay').classList.add('hidden');
        document.getElementById('adminApp').style.display = 'flex';
        renderTab(currentTab || 'dashboard');
        updateStats();
    } else {
        errorEl.style.display = 'block';
    }
}

function logoutAdmin() {
    if (confirm('Выйти из админки?')) {
        isLoggedIn = false;
        window.location.hash = '';
        window.location.reload();
    }
}

// ===== ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК =====
let currentTab = 'dashboard';

function switchTab(tab) {
    if (!isLoggedIn) { checkAuth(); return; }
    currentTab = tab;
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));
    document.querySelector(`.menu-item[data-tab="${tab}"]`).classList.add('active');
    renderTab(tab);
}

function renderTab(tab) {
    if (!isLoggedIn) return;
    const container = document.getElementById('tabContent');
    switch(tab) {
        case 'dashboard': renderDashboard(container); break;
        case 'appointments': renderAppointments(container); break;
        case 'masters': renderMasters(container); break;
        case 'calendar': renderCalendarTab(container); break;
        default: container.innerHTML = '<p>Страница не найдена</p>';
    }
}

// ===== DASHBOARD =====
function renderDashboard(container) {
    const stats = DB.getStats();
    const appointments = DB.getAppointments();
    
    let html = `
        <div class="dashboard-stats">
            <div class="stat-card"><div class="number">${stats.total}</div><div class="label">Всего записей</div></div>
            <div class="stat-card"><div class="number">${stats.today}</div><div class="label">Сегодня</div></div>
            <div class="stat-card"><div class="number">${stats.confirmed}</div><div class="label">Подтверждено</div></div>
            <div class="stat-card"><div class="number">${stats.pending}</div><div class="label">Ожидают</div></div>
            <div class="stat-card"><div class="number">${stats.completed}</div><div class="label">Выполнено</div></div>
            <div class="stat-card"><div class="number">${stats.cancelled}</div><div class="label">Отменено</div></div>
        </div>
    `;

    const recent = appointments.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    html += `<div class="table-wrapper"><table>
        <thead><tr><th>Клиент</th><th>Услуга</th><th>Дата</th><th>Статус</th></tr></thead>
        <tbody>
            ${recent.map(a => {
                const master = DB.getMaster(a.masterId);
                const statusMap = { pending: 'Ожидает', confirmed: 'Подтверждено', completed: 'Выполнено', cancelled: 'Отменено' };
                return `<tr>
                    <td>${a.clientName}</td>
                    <td>${a.serviceName} (${master ? master.name : '—'})</td>
                    <td>${a.date} ${a.time}</td>
                    <td><span class="status-badge status-${statusMap[a.status] || a.status}">${statusMap[a.status] || a.status}</span></td>
                </tr>`;
            }).join('')}
            ${recent.length === 0 ? '<tr><td colspan="4" style="text-align:center;color:#8A8580;">Нет записей</td></tr>' : ''}
        </tbody>
    </table></div>`;

    container.innerHTML = html;
    updateStats();
}

function updateStats() {
    const stats = DB.getStats();
    document.getElementById('statTotal').textContent = stats.total;
    document.getElementById('statToday').textContent = stats.today;
}

// ===== APPOINTMENTS =====
function renderAppointments(container) {
    const appointments = DB.getAppointments();
    const statusMap = { pending: 'Ожидает', confirmed: 'Подтверждено', completed: 'Выполнено', cancelled: 'Отменено' };
    
    let html = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <h2 style="font-size:22px;">📅 Все записи</h2>
            <button class="btn-header" onclick="openAddAppointmentModal()" style="background:#C9A96E;color:#0D0D0D;padding:8px 16px;font-weight:600;">
                <i class="fas fa-plus"></i> Добавить
            </button>
        </div>
        <div class="table-wrapper"><table>
            <thead><tr>
                <th>Клиент</th><th>Услуга</th><th>Мастер</th><th>Дата</th><th>Время</th><th>Статус</th><th>Действия</th>
            </tr></thead>
            <tbody>
                ${appointments.sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).map(a => {
                    const master = DB.getMaster(a.masterId);
                    return `<tr>
                        <td>${a.clientName}</td>
                        <td>${a.serviceName}</td>
                        <td>${master ? master.name : '—'}</td>
                        <td>${a.date}</td>
                        <td>${a.time}</td>
                        <td><span class="status-badge status-${statusMap[a.status] || a.status}">${statusMap[a.status] || a.status}</span></td>
                        <td class="actions-cell">
                            <button class="btn-action success" onclick="updateStatus(${a.id}, 'confirmed')">✅</button>
                            <button class="btn-action success" onclick="updateStatus(${a.id}, 'completed')">✔️</button>
                            <button class="btn-action danger" onclick="updateStatus(${a.id}, 'cancelled')">❌</button>
                            <button class="btn-action danger" onclick="deleteAppointment(${a.id})">🗑️</button>
                        </td>
                    </tr>`;
                }).join('')}
                ${appointments.length === 0 ? '<tr><td colspan="7" style="text-align:center;color:#8A8580;">Нет записей</td></tr>' : ''}
            </tbody>
        </table></div>`;
    
    container.innerHTML = html;
}

function updateStatus(id, status) {
    if (!confirm(`Изменить статус на "${status}"?`)) return;
    DB.updateAppointment(id, { status });
    renderTab(currentTab);
    updateStats();
}

function deleteAppointment(id) {
    if (!confirm('Удалить запись?')) return;
    DB.deleteAppointment(id);
    renderTab(currentTab);
    updateStats();
}

// ===== ДОБАВЛЕНИЕ ЗАПИСИ =====
function openAddAppointmentModal() {
    const masters = DB.getMasters();
    const services = [];
    masters.forEach(m => {
        m.services.forEach(s => {
            services.push({ ...s, masterId: m.id, masterName: m.name });
        });
    });

    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = '✏️ Добавить запись';
    document.getElementById('modalBody').innerHTML = `
        <form onsubmit="submitAppointment(event)">
            <div class="form-group">
                <label>Имя клиента *</label>
                <input type="text" id="aClientName" required placeholder="Иван Петров">
            </div>
            <div class="form-group">
                <label>Телефон</label>
                <input type="tel" id="aPhone" placeholder="+7 (999) 123-45-67">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="aEmail" placeholder="client@mail.ru">
            </div>
            <div class="form-group">
                <label>Услуга *</label>
                <select id="aService" required>
                    <option value="">Выберите услугу</option>
                    ${services.map(s => `<option value="${s.masterId}|${s.name}|${s.price}">${s.masterName}: ${s.name} (${s.price}₽)</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Дата *</label>
                <input type="date" id="aDate" required>
            </div>
            <div class="form-group">
                <label>Время *</label>
                <input type="time" id="aTime" required>
            </div>
            <div class="form-group">
                <label>Статус</label>
                <select id="aStatus">
                    <option value="pending">Ожидает</option>
                    <option value="confirmed">Подтверждено</option>
                    <option value="completed">Выполнено</option>
                    <option value="cancelled">Отменено</option>
                </select>
            </div>
            <button type="submit" class="btn-submit">💾 Сохранить</button>
        </form>
    `;
    overlay.classList.add('active');
}

function submitAppointment(e) {
    e.preventDefault();
    const serviceData = document.getElementById('aService').value.split('|');
    const data = {
        clientName: document.getElementById('aClientName').value.trim(),
        phone: document.getElementById('aPhone').value.trim(),
        email: document.getElementById('aEmail').value.trim(),
        masterId: serviceData[0],
        serviceName: serviceData[1],
        servicePrice: parseInt(serviceData[2]) || 0,
        date: document.getElementById('aDate').value,
        time: document.getElementById('aTime').value,
        status: document.getElementById('aStatus').value
    };

    if (!data.clientName || !data.masterId || !data.date || !data.time) {
        alert('Заполните все обязательные поля!');
        return;
    }

    DB.addAppointment(data);
    closeModal();
    renderTab(currentTab);
    updateStats();
    alert('✅ Запись добавлена!');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

// ===== MASTERS =====
function renderMasters(container) {
    const masters = DB.getMasters();
    
    let html = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <h2 style="font-size:22px;">👩‍🎨 Мастера</h2>
            <button class="btn-header" onclick="openAddMasterModal()" style="background:#C9A96E;color:#0D0D0D;padding:8px 16px;font-weight:600;">
                <i class="fas fa-plus"></i> Добавить
            </button>
        </div>
        <div class="table-wrapper"><table>
            <thead><tr><th>Имя</th><th>Специальность</th><th>Услуг</th><th>Действия</th></tr></thead>
            <tbody>
                ${masters.map(m => `<tr>
                    <td><strong>${m.name}</strong></td>
                    <td>${m.specialty}</td>
                    <td>${m.services.length}</td>
                    <td class="actions-cell">
                        <button class="btn-action" onclick="editMaster('${m.id}')"><i class="fas fa-edit"></i></button>
                        <button class="btn-action danger" onclick="deleteMaster('${m.id}')"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>`).join('')}
                ${masters.length === 0 ? '<tr><td colspan="4" style="text-align:center;color:#8A8580;">Нет мастеров</td></tr>' : ''}
            </tbody>
        </table></div>`;
    
    container.innerHTML = html;
}

function openAddMasterModal() {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = '👩‍🎨 Добавить мастера';
    document.getElementById('modalBody').innerHTML = `
        <form onsubmit="submitMaster(event)">
            <div class="form-group">
                <label>Имя *</label>
                <input type="text" id="mName" required placeholder="Иван Иванов">
            </div>
            <div class="form-group">
                <label>Специальность *</label>
                <input type="text" id="mSpecialty" required placeholder="Парикмахер-колорист">
            </div>
            <div class="form-group">
                <label>Фото (URL)</label>
                <input type="text" id="mPhoto" placeholder="https://example.com/photo.jpg">
            </div>
            <button type="submit" class="btn-submit">💾 Добавить</button>
        </form>
    `;
    overlay.classList.add('active');
}

function submitMaster(e) {
    e.preventDefault();
    const name = document.getElementById('mName').value.trim();
    const specialty = document.getElementById('mSpecialty').value.trim();
    const photo = document.getElementById('mPhoto').value.trim() || 
        `data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23C9A96E"/%3E%3Ctext x="100" y="120" font-size="60" fill="white" text-anchor="middle" font-family="Arial"%3E${name.split(' ').map(w=>w[0]).join('')}%3C/text%3E%3C/svg%3E`;

    if (!name || !specialty) { alert('Заполните имя и специальность'); return; }

    const masters = DB.getMasters();
    masters.push({
        id: 'master_' + Date.now(),
        name,
        specialty,
        photo,
        services: []
    });
    DB.saveMasters(masters);
    closeModal();
    renderTab(currentTab);
    alert('✅ Мастер добавлен!');
}

function deleteMaster(id) {
    if (!confirm('Удалить мастера?')) return;
    let masters = DB.getMasters();
    masters = masters.filter(m => m.id !== id);
    DB.saveMasters(masters);
    renderTab(currentTab);
}

function editMaster(id) {
    const masters = DB.getMasters();
    const master = masters.find(m => m.id === id);
    if (!master) return;

    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = '✏️ Редактировать мастера';
    document.getElementById('modalBody').innerHTML = `
        <form onsubmit="submitEditMaster(event, '${id}')">
            <div class="form-group">
                <label>Имя *</label>
                <input type="text" id="eName" value="${master.name}" required>
            </div>
            <div class="form-group">
                <label>Специальность *</label>
                <input type="text" id="eSpecialty" value="${master.specialty}" required>
            </div>
            <div class="form-group">
                <label>Фото (URL)</label>
                <input type="text" id="ePhoto" value="${master.photo || ''}">
            </div>
            <div style="margin:12px 0;">
                <h4 style="margin-bottom:8px;">Услуги (${master.services.length})</h4>
                <div style="max-height:200px;overflow-y:auto;font-size:13px;color:#8A8580;">
                    ${master.services.map((s,i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
                        <span>${s.name}</span>
                        <span>${s.price}₽</span>
                    </div>`).join('')}
                    ${master.services.length === 0 ? '<p style="color:#8A8580;">Нет услуг</p>' : ''}
                </div>
            </div>
            <button type="submit" class="btn-submit">💾 Сохранить</button>
        </form>
    `;
    overlay.classList.add('active');
}

function submitEditMaster(e, id) {
    e.preventDefault();
    const masters = DB.getMasters();
    const master = masters.find(m => m.id === id);
    if (!master) return;

    master.name = document.getElementById('eName').value.trim();
    master.specialty = document.getElementById('eSpecialty').value.trim();
    master.photo = document.getElementById('ePhoto').value.trim();
    DB.saveMasters(masters);
    closeModal();
    renderTab(currentTab);
    alert('✅ Мастер обновлён!');
}

// ===== CALENDAR =====
let calendarMonth = new Date().getMonth();
let calendarYear = new Date().getFullYear();

function renderCalendarTab(container) {
    let html = `
        <div class="calendar-container">
            <div class="calendar-header">
                <button class="calendar-nav" onclick="changeCalendarMonthTab(-1)">‹</button>
                <h3 id="calendarLabel">${getMonthName(calendarMonth)} ${calendarYear}</h3>
                <button class="calendar-nav" onclick="changeCalendarMonthTab(1)">›</button>
            </div>
            <div class="calendar-grid" id="adminCalendarGrid"></div>
        </div>
        <div style="margin-top:16px;" id="calendarDayDetails">
            <p style="color:#8A8580;">Нажмите на дату, чтобы увидеть записи</p>
        </div>
    `;
    container.innerHTML = html;
    renderAdminCalendar(calendarMonth, calendarYear);
}

function renderAdminCalendar(month, year) {
    const grid = document.getElementById('adminCalendarGrid');
    if (!grid) return;

    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const appointments = DB.getAppointments();

    let html = days.map(d => `<div class="day-header">${d}</div>`).join('');
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    for (let i = 0; i < startOffset; i++) html += `<div class="day empty"></div>`;

    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
        const dayAppointments = appointments.filter(a => a.date === dateStr);
        const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year;
        
        html += `
            <div class="day ${isToday ? 'today' : ''} ${dayAppointments.length > 0 ? 'has-bookings' : ''}"
                 onclick="showDayDetails('${dateStr}')">
                ${i}
                ${dayAppointments.length > 0 ? '<span class="dot"></span>' : ''}
            </div>
        `;
    }
    grid.innerHTML = html;

    const label = document.getElementById('calendarLabel');
    if (label) label.textContent = `${getMonthName(month)} ${year}`;
}

function changeCalendarMonthTab(delta) {
    calendarMonth += delta;
    if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
    else if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
    renderAdminCalendar(calendarMonth, calendarYear);
    document.getElementById('calendarDayDetails').innerHTML = '<p style="color:#8A8580;">Нажмите на дату, чтобы увидеть записи</p>';
}

function showDayDetails(date) {
    const appointments = DB.getAppointments().filter(a => a.date === date);
    const container = document.getElementById('calendarDayDetails');
    const statusMap = { pending: 'Ожидает', confirmed: 'Подтверждено', completed: 'Выполнено', cancelled: 'Отменено' };
    
    if (appointments.length === 0) {
        container.innerHTML = `<p style="color:#8A8580;">📭 Нет записей на ${date}</p>`;
        return;
    }

    container.innerHTML = `
        <div class="table-wrapper"><table>
            <thead><tr><th>Клиент</th><th>Услуга</th><th>Время</th><th>Статус</th></tr></thead>
            <tbody>
                ${appointments.sort((a,b) => a.time.localeCompare(b.time)).map(a => `
                    <tr>
                        <td>${a.clientName}</td>
                        <td>${a.serviceName}</td>
                        <td>${a.time}</td>
                        <td><span class="status-badge status-${statusMap[a.status] || a.status}">${statusMap[a.status] || a.status}</span></td>
                    </tr>
                `).join('')}
            </tbody>
        </table></div>
    `;
}

function getMonthName(month) {
    return ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'][month];
}

// ===== ЗАКРЫТИЕ МОДАЛКИ =====
document.getElementById('modalOverlay').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
});

// ===== ИНИЦИАЛИЗАЦИЯ =====
document.addEventListener('DOMContentLoaded', function() {
    // Проверяем хэш
    if (window.location.hash === '#/admin') {
        checkAuth();
        if (isLoggedIn) {
            renderTab('dashboard');
            updateStats();
        }
    } else {
        // Если не #/admin — показываем страницу входа, но не блокируем
        document.getElementById('loginOverlay').classList.add('hidden');
        document.getElementById('adminApp').style.display = 'flex';
        renderTab('dashboard');
        updateStats();
    }

    // Следим за изменением хэша
    window.addEventListener('hashchange', function() {
        if (window.location.hash === '#/admin') {
            checkAuth();
            if (isLoggedIn) {
                renderTab(currentTab || 'dashboard');
                updateStats();
            }
        } else {
            // Если ушли с админки — ничего не делаем
        }
    });
});