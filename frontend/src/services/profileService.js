import api from './api';

export const profileService = {
    // Get current user profile
    getProfile: async () => {
        const response = await api.get('/profile');
        return response.data;
    },

    // Update profile (full name)
    updateProfile: async (data) => {
        const response = await api.put('/profile', data);
        return response.data;
    },

    // Upload profile image
    uploadProfileImage: async (file) => {
        const formData = new FormData();
        formData.append('image', file);

        const response = await api.post('/profile/upload-image', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    // Change password
    changePassword: async (passwords) => {
        const response = await api.put('/profile/password', passwords);
        return response.data;
    }
};
