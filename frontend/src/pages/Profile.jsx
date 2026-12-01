import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Coins,
  Camera,
  CheckCircle2,
  AlertCircle,
  Save,
  X,
  ArrowLeft,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

// Helper to resolve full photo URL from relative backend path
export const getProfilePhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
    return photoPath;
  }
  const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');
  return `${backendBase}${photoPath.startsWith('/') ? '' : '/'}${photoPath}`;
};

const Profile = () => {
  const { user, updateProfile, uploadPhoto, loading: authLoading } = useAuth();

  const fileInputRef = useRef(null);

  // Form states initialized with real user data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredCurrency: 'INR',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Image preview state
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  // Synchronize form with authenticated user
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        preferredCurrency: user.preferredCurrency || user.currency || 'INR',
      });
      setPhotoPreview(getProfilePhotoUrl(user.profilePhoto));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setErrorMessage('');
    setSuccessMessage('');
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full name is required.';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please provide a valid email address.';
    }

    if (formData.phone && formData.phone.trim()) {
      const cleanPhone = formData.phone.trim();
      if (!/^[+]?[\d\s\-()]{7,20}$/.test(cleanPhone)) {
        errors.phone = 'Please provide a valid phone number (7-20 digits).';
      }
    }

    if (!['INR', 'USD', 'EUR', 'GBP'].includes(formData.preferredCurrency)) {
      errors.preferredCurrency = 'Preferred currency must be INR, USD, EUR, or GBP.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Photo selection & preview
  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate MIME type
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validMimes.includes(file.type)) {
      setErrorMessage('Unsupported image format. Please select JPEG, PNG, WEBP, or GIF.');
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMessage('Image size exceeds 5MB limit. Please choose a smaller photo.');
      return;
    }

    setSelectedPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Upload Photo immediately
  const handleUploadPhoto = async () => {
    if (!selectedPhotoFile) return;

    try {
      setUploadingPhoto(true);
      setErrorMessage('');
      setSuccessMessage('');

      const data = new FormData();
      data.append('photo', selectedPhotoFile);

      await uploadPhoto(data);
      setSelectedPhotoFile(null);
      setSuccessMessage('Profile photo updated successfully!');
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to upload profile photo.'
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Cancel photo selection preview
  const handleCancelPhotoPreview = () => {
    setSelectedPhotoFile(null);
    setPhotoPreview(getProfilePhotoUrl(user?.profilePhoto));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Submit Profile Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      await updateProfile({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        preferredCurrency: formData.preferredCurrency,
      });

      setSuccessMessage('Profile details saved successfully!');
      setIsEditing(false);
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Failed to update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        preferredCurrency: user.preferredCurrency || user.currency || 'INR',
      });
    }
    setFieldErrors({});
    setErrorMessage('');
    setIsEditing(false);
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading your profile details..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header navigation */}
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          User Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your personal travel information, contact details, and currency preference
        </p>
      </div>

      {/* Status Messages */}
      {successMessage && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <p className="text-xs font-semibold">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6">
          <ErrorMessage message={errorMessage} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Profile Card & Photo */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center shadow-xs">
            {/* Avatar & Photo Upload */}
            <div className="relative inline-block mx-auto mb-4">
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-slate-100 bg-slate-100 mx-auto flex items-center justify-center shadow-inner">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt={user?.name || 'Profile'}
                    className="w-full h-full object-cover"
                    onError={() => setPhotoPreview(null)}
                  />
                ) : (
                  <User className="w-14 h-14 text-slate-400" />
                )}
              </div>

              {/* Upload Trigger Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute bottom-1 right-1 p-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white shadow-md transition cursor-pointer"
                title="Change Photo"
              >
                <Camera className="w-4 h-4" />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            {/* Photo Action Confirmation if new photo selected */}
            {selectedPhotoFile && (
              <div className="mb-4 p-3 rounded-xl bg-sky-50 border border-sky-100 text-xs">
                <p className="font-semibold text-slate-700 mb-2 truncate">
                  {selectedPhotoFile.name}
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleUploadPhoto}
                    disabled={uploadingPhoto}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-xs transition"
                  >
                    {uploadingPhoto ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Save Photo</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelPhotoPreview}
                    disabled={uploadingPhoto}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold text-xs transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">{user?.email}</p>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-semibold text-slate-600 uppercase">
                {formData.preferredCurrency}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[11px] font-semibold text-emerald-700">
                Verified Account
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Profile Details & Edit Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
                <p className="text-xs text-slate-500">
                  {isEditing
                    ? 'Edit your profile fields and save updates to MongoDB'
                    : 'Your personal information and travel preferences'}
                </p>
              </div>

              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    disabled={!isEditing || saving}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition ${
                      fieldErrors.name
                        ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                        : isEditing
                        ? 'border-slate-300 bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    disabled={!isEditing || saving}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition ${
                      fieldErrors.email
                        ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                        : isEditing
                        ? 'border-slate-300 bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>
                )}
                {isEditing && (
                  <p className="mt-1 text-[11px] text-slate-400">
                    Changing your email will update your login credentials.
                  </p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    disabled={!isEditing || saving}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition ${
                      fieldErrors.phone
                        ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                        : isEditing
                        ? 'border-slate-300 bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Preferred Currency */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Currency
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Coins className="w-4 h-4" />
                  </div>
                  <select
                    name="preferredCurrency"
                    disabled={!isEditing || saving}
                    value={formData.preferredCurrency}
                    onChange={handleChange}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition ${
                      isEditing
                        ? 'border-slate-300 bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-100'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 cursor-not-allowed'
                    }`}
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                  </select>
                </div>
                {fieldErrors.preferredCurrency && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.preferredCurrency}</p>
                )}
                <p className="mt-1 text-[11px] text-slate-400">
                  Default currency applied to your new trips and expense estimates.
                </p>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={saving}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs transition disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
