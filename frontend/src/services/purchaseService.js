import api from './api';

export const purchaseService = {
    getAll: async (params = {}) => {
        const response = await api.get('/purchases', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/purchases/${id}`);
        return response.data;
    },

    getNextInvoice: async () => {
        const response = await api.get('/purchases/next-invoice');
        return response.data;
    },

    create: async (purchaseData) => {
        const response = await api.post('/purchases', purchaseData);
        return response.data;
    },

    update: async (id, purchaseData) => {
        const response = await api.put(`/purchases/${id}`, purchaseData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/purchases/${id}`);
        return response.data;
    }
};
