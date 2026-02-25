import api from './api';

export const dashboardService = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    },

    getSalesTrend: async () => {
        const response = await api.get('/dashboard/sales-trend');
        return response.data;
    },

    getProductDistribution: async () => {
        const response = await api.get('/dashboard/product-distribution');
        return response.data;
    },

    getProfitLoss: async () => {
        const response = await api.get('/dashboard/profit-loss');
        return response.data;
    },

    // New enhanced dashboard endpoints
    getEnhancedStats: async () => {
        const response = await api.get('/dashboard/enhanced-stats');
        return response.data;
    },

    getLast7Days: async () => {
        const response = await api.get('/dashboard/last-7-days');
        return response.data;
    },

    getTopCustomers: async () => {
        const response = await api.get('/dashboard/top-customers');
        return response.data;
    },

    getProductsByQuantity: async () => {
        const response = await api.get('/dashboard/products-by-quantity');
        return response.data;
    },

    getRecentEntries: async () => {
        const response = await api.get('/dashboard/recent-entries');
        return response.data;
    }
};

export const reportService = {
    getTodaySales: async () => {
        const response = await api.get('/reports/today-sales');
        return response.data;
    },

    getProfitLoss: async (params = {}) => {
        const response = await api.get('/reports/profit-loss', { params });
        return response.data;
    }
};
