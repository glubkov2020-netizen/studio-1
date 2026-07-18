// db.js - Общая база данных для сайта и админки
const DB = {
    KEYS: {
        MASTERS: 'studio_masters',
        APPOINTMENTS: 'studio_appointments'
    },

    init() {
        if (!localStorage.getItem(this.KEYS.MASTERS)) {
            const masters = [
                {
                    id: 'natalia',
                    name: 'Наталья Мельникова',
                    specialty: 'Парикмахер-колорист',
                    photo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23C9A96E"/%3E%3Ctext x="100" y="120" font-size="60" fill="white" text-anchor="middle" font-family="Arial"%3EНМ%3C/text%3E%3C/svg%3E',
                    services: [
                        { name: 'Маникюр с покрытием гель-лак', category: 'Маникюр', price: 2000, duration: '2 ч' },
                        { name: 'Ламинирование ресниц', category: 'Ресницы', price: 2300, duration: '1 ч 15 м' },
                        { name: 'Наращивание ресниц (Классика)', category: 'Ресницы', price: 2000, duration: '1 ч 30 м' },
                        { name: 'Наращивание ресниц (2D)', category: 'Ресницы', price: 3000, duration: '2 ч' },
                        { name: 'Наращивание ногтей', category: 'Маникюр', price: 3000, duration: '2 ч' }
                    ]
                },
                {
                    id: 'victoria',
                    name: 'Виктория Селитренникова',
                    specialty: 'Мастер перманентного макияжа',
                    photo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23C9A96E"/%3E%3Ctext x="100" y="120" font-size="60" fill="white" text-anchor="middle" font-family="Arial"%3EВС%3C/text%3E%3C/svg%3E',
                    services: [
                        { name: 'Перманентный макияж бровей', category: 'Перманент', price: 9000, duration: '2 ч 30 м' },
                        { name: 'Перманентный макияж губ', category: 'Перманент', price: 9000, duration: '3 ч' }
                    ]
                },
                {
                    id: 'tatiana',
                    name: 'Татьяна Тысячина',
                    specialty: 'Специалист по солярию',
                    photo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23C9A96E"/%3E%3Ctext x="100" y="120" font-size="60" fill="white" text-anchor="middle" font-family="Arial"%3EТТ%3C/text%3E%3C/svg%3E',
                    services: [
                        { name: 'Загар премиум (1 минута)', category: 'Солярий', price: 33, duration: '20 м' }
                    ]
                },
                {
                    id: 'yulia',
                    name: 'Юлия Скуртол',
                    specialty: 'Мастер педикюра и маникюра',
                    photo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23C9A96E"/%3E%3Ctext x="100" y="120" font-size="60" fill="white" text-anchor="middle" font-family="Arial"%3EЮС%3C/text%3E%3C/svg%3E',
                    services: [
                        { name: 'Педикюр Smart', category: 'Педикюр', price: 1900, duration: '45 м' }
                    ]
                }
            ];
            localStorage.setItem(this.KEYS.MASTERS, JSON.stringify(masters));
        }

        if (!localStorage.getItem(this.KEYS.APPOINTMENTS)) {
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            const appointments = [
                {
                    id: 1,
                    clientName: 'Екатерина Иванова',
                    phone: '+7 (999) 123-45-67',
                    email: 'ekaterina@mail.ru',
                    masterId: 'natalia',
                    serviceName: 'Маникюр с покрытием гель-лак',
                    servicePrice: 2000,
                    date: this.formatDate(today),
                    time: '10:00',
                    status: 'confirmed',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 2,
                    clientName: 'Мария Петрова',
                    phone: '+7 (999) 234-56-78',
                    email: 'maria@mail.ru',
                    masterId: 'natalia',
                    serviceName: 'Наращивание ресниц (Классика)',
                    servicePrice: 2000,
                    date: this.formatDate(today),
                    time: '14:30',
                    status: 'pending',
                    createdAt: new Date().toISOString()
                },
                {
                    id: 3,
                    clientName: 'Анна Сидорова',
                    phone: '+7 (999) 345-67-89',
                    email: 'anna@mail.ru',
                    masterId: 'victoria',
                    serviceName: 'Перманентный макияж губ',
                    servicePrice: 9000,
                    date: this.formatDate(tomorrow),
                    time: '11:00',
                    status: 'confirmed',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(this.KEYS.APPOINTMENTS, JSON.stringify(appointments));
        }
    },

    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return year + '-' + month + '-' + day;
    },

    // === МАСТЕРА ===
    getMasters() {
        return JSON.parse(localStorage.getItem(this.KEYS.MASTERS)) || [];
    },

    saveMasters(masters) {
        localStorage.setItem(this.KEYS.MASTERS, JSON.stringify(masters));
    },

    getMaster(id) {
        const masters = this.getMasters();
        return masters.find(m => m.id === id);
    },

    // === ЗАПИСИ ===
    getAppointments() {
        return JSON.parse(localStorage.getItem(this.KEYS.APPOINTMENTS)) || [];
    },

    saveAppointments(appointments) {
        localStorage.setItem(this.KEYS.APPOINTMENTS, JSON.stringify(appointments));
    },

    addAppointment(data) {
        const appointments = this.getAppointments();
        const appointment = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            ...data,
            createdAt: new Date().toISOString()
        };
        appointments.push(appointment);
        this.saveAppointments(appointments);
        return appointment;
    },

    updateAppointment(id, updates) {
        const appointments = this.getAppointments();
        const index = appointments.findIndex(a => a.id === id);
        if (index !== -1) {
            appointments[index] = { ...appointments[index], ...updates };
            this.saveAppointments(appointments);
            return appointments[index];
        }
        return null;
    },

    deleteAppointment(id) {
        let appointments = this.getAppointments();
        appointments = appointments.filter(a => a.id !== id);
        this.saveAppointments(appointments);
    },

    getAppointmentsByDate(date) {
        const appointments = this.getAppointments();
        return appointments.filter(a => a.date === date);
    },

    getAppointmentsByMaster(masterId) {
        const appointments = this.getAppointments();
        return appointments.filter(a => a.masterId === masterId);
    },

    getAppointmentsByDateAndMaster(date, masterId) {
        const appointments = this.getAppointments();
        return appointments.filter(a => a.date === date && a.masterId === masterId);
    },

    getBusyTimes(date, masterId) {
        const appointments = this.getAppointmentsByDateAndMaster(date, masterId);
        return appointments.map(a => a.time);
    },

    // === СТАТИСТИКА ===
    getStats() {
        const appointments = this.getAppointments();
        const today = this.formatDate(new Date());
        const todayAppointments = appointments.filter(a => a.date === today);
        
        return {
            total: appointments.length,
            today: todayAppointments.length,
            confirmed: appointments.filter(a => a.status === 'confirmed').length,
            pending: appointments.filter(a => a.status === 'pending').length,
            completed: appointments.filter(a => a.status === 'completed').length,
            cancelled: appointments.filter(a => a.status === 'cancelled').length
        };
    },

    // === ЭКСПОРТ/ИМПОРТ ===
    exportAll() {
        return {
            masters: this.getMasters(),
            appointments: this.getAppointments(),
            exportedAt: new Date().toISOString()
        };
    },

    importAll(data) {
        if (data.masters) this.saveMasters(data.masters);
        if (data.appointments) this.saveAppointments(data.appointments);
    }
};

DB.init();
window.DB = DB;