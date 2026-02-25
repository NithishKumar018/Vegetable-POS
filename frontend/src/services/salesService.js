import api from './api';

export const salesService = {
    getAll: async (params = {}) => {
        const response = await api.get('/sales', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/sales/${id}`);
        return response.data;
    },

    getNextInvoice: async () => {
        const response = await api.get('/sales/next-invoice');
        return response.data;
    },

    create: async (saleData) => {
        const response = await api.post('/sales', saleData);
        return response.data;
    },

    update: async (id, saleData) => {
        const response = await api.put(`/sales/${id}`, saleData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/sales/${id}`);
        return response.data;
    }
};
