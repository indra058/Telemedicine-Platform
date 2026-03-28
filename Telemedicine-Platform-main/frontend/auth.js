const BASE_URL = 'http://localhost:5000/api';

const api = {
    async fetch(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
            ...(token && { 'x-auth-token': token }),
            ...options.headers
        };

        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, {
                ...options,
                headers
            });

            let data;
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                data = await response.json();
            } else {
                data = { msg: await response.text() };
            }

            if (!response.ok) {
                // Show toast for errors
                auth.showToast(data.msg || 'Something went wrong', 'danger');
                throw new Error(data.msg || 'Something went wrong');
            }
            return data;
        } catch (err) {
            if (err.message !== 'Failed to fetch') {
                auth.showToast(err.message, 'danger');
            }
            throw err;
        }
    },

    get(endpoint) {
        return this.fetch(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.fetch(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    patch(endpoint, body) {
        return this.fetch(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(body)
        });
    },

    put(endpoint, body) {
        return this.fetch(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body)
        });
    }
};

const auth = {
    saveUser(data) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
    },

    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    },

    checkAuth() {
        if (!localStorage.getItem('token')) {
            window.location.href = 'login.html';
        }
    },

    showToast(message, type = 'info') {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <div class="toast-icon">${type === 'danger' ? '⚠️' : 'ℹ️'}</div>
            <div class="toast-message">${message}</div>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    },

    redirectIfRefresh() {
        const perfEntries = performance.getEntriesByType("navigation");
        if (perfEntries.length > 0 && perfEntries[0].type === "reload") {
            window.location.href = 'index.html';
        }
    }
};


