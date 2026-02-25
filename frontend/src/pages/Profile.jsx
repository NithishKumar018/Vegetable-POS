import React, { useState, useEffect } from 'react';
import config from '../config';
import { profileService } from '../services/profileService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Button from '../components/Common/Button';
import FormInput from '../components/Common/FormInput';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

    const [profileForm, setProfileForm] = useState({
        full_name: '',
        username: ''
    });

    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const response = await profileService.getProfile();
            if (response.success) {
                setProfile(response.data);
                setProfileForm({
                    full_name: response.data.full_name,
                    username: response.data.username
                });
                if (response.data.profile_image) {
                    setImagePreview(`${config.IMAGE_URL}${response.data.profile_image}`);
                }
            }
        } catch (err) {
            showToast('Failed to load profile', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showToast('Image size must be less than 5MB', 'error');
                return;
            }
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageUpload = async () => {
        if (!selectedFile) {
            showToast('Please select an image first', 'warning');
            return;
        }

        try {
            const response = await profileService.uploadProfileImage(selectedFile);
            if (response.success) {
                showToast('Profile image updated successfully!', 'success');
                setSelectedFile(null);
                loadProfile();
                // Update user context
                if (updateUser) {
                    updateUser({ ...user, profile_image: response.data.profile_image });
                }
            }
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to upload image', 'error');
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await profileService.updateProfile(profileForm);
            if (response.success) {
                showToast('Profile updated successfully!', 'success');
                loadProfile();
                // Update user context
                if (updateUser) {
                    updateUser({
                        ...user,
                        full_name: profileForm.full_name,
                        username: profileForm.username
                    });
                }
            }
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to update profile', 'error');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (passwordForm.new_password !== passwordForm.confirm_password) {
            showToast('New passwords do not match', 'error');
            return;
        }

        if (passwordForm.new_password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            const response = await profileService.changePassword({
                current_password: passwordForm.current_password,
                new_password: passwordForm.new_password
            });
            if (response.success) {
                showToast('Password changed successfully!', 'success');
                setPasswordForm({
                    current_password: '',
                    new_password: '',
                    confirm_password: ''
                });
            }
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to change password', 'error');
        }
    };

    if (loading) return <LoadingSpinner text="Loading profile..." />;

    return (
        <div className="profile-page">
            <h1>{profile?.full_name || 'My Profile'}</h1>

            <div className="profile-grid">
                {/* Profile Image Card */}
                <div className="profile-card">
                    <h2><i className="fas fa-image"></i> Profile Picture</h2>
                    <div className="profile-image-section">
                        <div className="profile-image-preview">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Profile"
                                    onError={() => setImagePreview(null)}
                                />
                            ) : (
                                <i className="fas fa-user-circle"></i>
                            )}
                        </div>
                        <div className="image-upload-controls">
                            <input
                                type="file"
                                id="profile-image"
                                accept="image/*"
                                onChange={handleImageChange}
                                style={{ display: 'none' }}
                            />
                            <label htmlFor="profile-image" className="btn btn-secondary">
                                <i className="fas fa-upload"></i> Choose Image
                            </label>
                            {selectedFile && (
                                <Button onClick={handleImageUpload} icon="fas fa-save">
                                    Upload Image
                                </Button>
                            )}
                        </div>
                        <p className="image-hint">Maximum size: 5MB. Formats: JPG, PNG, GIF</p>
                    </div>
                </div>

                {/* Profile Information Card */}
                <div className="profile-card">
                    <h2><i className="fas fa-user"></i> Profile Information</h2>
                    <form onSubmit={handleProfileUpdate}>
                        <FormInput
                            label="Full Name"
                            name="full_name"
                            value={profileForm.full_name}
                            onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                            required
                        />
                        <FormInput
                            label="Username"
                            name="username"
                            value={profileForm.username}
                            onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                            required
                        />
                        <div className="form-actions">
                            <Button type="submit" icon="fas fa-save">
                                Update Profile
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Change Password Card */}
                <div className="profile-card full-width">
                    <h2><i className="fas fa-lock"></i> Change Password</h2>
                    <form onSubmit={handlePasswordChange}>
                        <div className="password-grid">
                            <FormInput
                                label="Current Password"
                                type="password"
                                name="current_password"
                                value={passwordForm.current_password}
                                onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                                required
                            />
                            <FormInput
                                label="New Password"
                                type="password"
                                name="new_password"
                                value={passwordForm.new_password}
                                onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                                required
                            />
                            <FormInput
                                label="Confirm New Password"
                                type="password"
                                name="confirm_password"
                                value={passwordForm.confirm_password}
                                onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-actions">
                            <Button type="submit" variant="secondary" icon="fas fa-key">
                                Change Password
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Profile;
