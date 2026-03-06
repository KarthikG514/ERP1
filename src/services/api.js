import axios from 'axios';

const BASE = 'https://agenticerp-git-main-yogeshs-projects-d137edb1.vercel.app';
const ax = axios.create({ baseURL: BASE });

ax.interceptors.request.use(cfg => {
    const auth = JSON.parse(localStorage.getItem('erp_auth') || 'null');
    if (auth?.token) cfg.headers.Authorization = `Bearer ${auth.token}`;
    return cfg;
});

export const api = {
    login: (email, password) => ax.post('/auth/login', { email, password }).then(r => r.data),
    getCompanyData: () => ax.get('/company/data').then(r => r.data),
    getDeptData: (dept) => ax.get(`/company/data/${dept}`).then(r => r.data),

    createOrder: (d) => ax.post('/orders', d).then(r => r.data),
    getOrders: () => ax.get('/orders').then(r => r.data),
    getOrder: (id) => ax.get(`/orders/${id}`).then(r => r.data),

    getDeptConfig: (dept) => ax.get(`/department/${dept}/config`).then(r => r.data),

    // FormData submission (supports file upload)
    deptSubmit: (dept, { order_id, completion_pct, approved, delay_reason, notes, image }) => {
        const fd = new FormData();
        fd.append('order_id', order_id);
        fd.append('completion_pct', completion_pct);
        fd.append('approved', approved ? 'true' : 'false');
        fd.append('delay_reason', delay_reason || '');
        fd.append('notes', notes || '');
        if (image) fd.append('image', image);
        return ax.post(`/department/${dept}/submit`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
        }).then(r => r.data);
    },

    rootDashboard: () => ax.get('/root/dashboard').then(r => r.data),
};
