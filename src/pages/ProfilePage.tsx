import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Camera,
  Upload,
  Lock,
  Bell,
  Shield,
  CreditCard,
  Globe,
  Link as LinkIcon,
  Github,
  Linkedin,
  Twitter,
  Award,
  BookOpen,
  TrendingUp,
  Target,
  Clock,
  CheckCircle,
  Star,
  Download,
  Share2,
  Settings,
  Eye,
  EyeOff,
  Trash2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { Button, Card, CardHeader, CardBody, Badge, Avatar, Progress, Spinner, Alert, Tabs, Input } from '../components/ui';
import { useAuth } from '../hooks';
import { formatDate, formatNumber } from '../utils/format';
import { cn } from '../utils/helpers';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'student' | 'instructor' | 'admin';
  bio: string;
  phone?: string;
  location?: string;
  website?: string;
  dateOfBirth?: Date;
  joinedDate: Date;
  social: {
    github?: string;
    linkedin?: string;
    twitter?: string;
  };
  preferences: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    courseUpdates: boolean;
    weeklyDigest: boolean;
    promotions: boolean;
    language: string;
    timezone: string;
    theme: 'light' | 'dark' | 'auto';
  };
  stats: {
    coursesEnrolled: number;
    coursesCompleted: number;
    hoursLearned: number;
    certificates: number;
    badges: number;
    points: number;
    rank: number;
    streak: number;
  };
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedDate: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface Certificate {
  id: string;
  courseTitle: string;
  issuedDate: Date;
  credentialId: string;
  skills: string[];
}

export const ProfilePage: React.FC = () => {
  const { user: authUser, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences' | 'achievements' | 'certificates'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Profile data
  const [profile, setProfile] = useState<UserProfile>({
    id: authUser?.id || '',
    name: authUser?.name || '',
    email: authUser?.email || '',
    avatar: authUser?.avatar || `https://i.pravatar.cc/150?u=${authUser?.id}`,
    role: authUser?.role as any || 'student',
    bio: 'Passionate learner exploring new technologies and improving my skills every day.',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    website: 'https://example.com',
    dateOfBirth: new Date(1995, 5, 15),
    joinedDate: new Date(2024, 0, 1),
    social: {
      github: 'username',
      linkedin: 'username',
      twitter: 'username',
    },
    preferences: {
      emailNotifications: true,
      pushNotifications: true,
      courseUpdates: true,
      weeklyDigest: false,
      promotions: false,
      language: 'en',
      timezone: 'America/New_York',
      theme: 'light',
    },
    stats: {
      coursesEnrolled: 12,
      coursesCompleted: 8,
      hoursLearned: 156,
      certificates: 8,
      badges: 24,
      points: 15420,
      rank: 127,
      streak: 15,
    },
  });

  const [editForm, setEditForm] = useState({...profile});

  // Security
  const [securityForm, setSecurityForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Achievements
  const [achievements] = useState<Achievement[]>([
    {
      id: 'ach-1',
      title: 'First Course',
      description: 'Complete your first course',
      icon: '🎓',
      earnedDate: new Date(2024, 1, 15),
      rarity: 'common',
    },
    {
      id: 'ach-2',
      title: 'Speed Learner',
      description: 'Complete 5 courses in a month',
      icon: '⚡',
      earnedDate: new Date(2024, 3, 10),
      rarity: 'rare',
    },
    {
      id: 'ach-3',
      title: 'Perfect Score',
      description: 'Get 100% in an assessment',
      icon: '💯',
      earnedDate: new Date(2024, 5, 20),
      rarity: 'epic',
    },
    {
      id: 'ach-4',
      title: 'Consistent Learner',
      description: 'Maintain a 30-day learning streak',
      icon: '🔥',
      earnedDate: new Date(2024, 7, 5),
      rarity: 'legendary',
    },
  ]);

  // Certificates
  const [certificates] = useState<Certificate[]>([
    {
      id: 'cert-1',
      courseTitle: 'Complete Web Development Bootcamp',
      issuedDate: new Date(2024, 2, 20),
      credentialId: 'CRT-WD-2024-001234',
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
    },
    {
      id: 'cert-2',
      courseTitle: 'Advanced React Patterns',
      issuedDate: new Date(2024, 4, 15),
      credentialId: 'CRT-RCT-2024-005678',
      skills: ['React', 'TypeScript', 'State Management', 'Performance'],
    },
    {
      id: 'cert-3',
      courseTitle: 'Node.js Microservices Architecture',
      issuedDate: new Date(2024, 6, 30),
      credentialId: 'CRT-NODE-2024-009876',
      skills: ['Node.js', 'Microservices', 'Docker', 'Kubernetes'],
    },
  ]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setLoading(true);
      // In real app, upload to server
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAvatar = reader.result as string;
        setProfile(prev => ({ ...prev, avatar: newAvatar }));
        setEditForm(prev => ({ ...prev, avatar: newAvatar }));
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Failed to upload avatar:', error);
      alert('Failed to upload avatar. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = () => {
    setEditForm({...profile});
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditForm({...profile});
    setIsEditing(false);
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      // In real app, save to server
      await new Promise(resolve => setTimeout(resolve, 500));
      setProfile(editForm);
      if (updateUser) {
        updateUser({
          name: editForm.name,
          email: editForm.email,
          avatar: editForm.avatar,
        });
      }
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to save profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!securityForm.currentPassword || !securityForm.newPassword || !securityForm.confirmPassword) {
      alert('Please fill in all password fields');
      return;
    }

    if (securityForm.newPassword !== securityForm.confirmPassword) {
      alert('New passwords do not match');
      return;
    }

    if (securityForm.newPassword.length < 8) {
      alert('Password must be at least 8 characters long');
      return;
    }

    try {
      setSaving(true);
      // In real app, change password via API
      await new Promise(resolve => setTimeout(resolve, 500));
      setSecurityForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Failed to change password:', error);
      alert('Failed to change password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePreferences = async (key: string, value: any) => {
    try {
      const newProfile = {
        ...profile,
        preferences: {
          ...profile.preferences,
          [key]: value,
        },
      };
      setProfile(newProfile);
      // In real app, save to server
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error) {
      console.error('Failed to update preference:', error);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );
    if (!confirmed) return;

    const doubleConfirm = window.prompt('Type "DELETE" to confirm account deletion:');
    if (doubleConfirm !== 'DELETE') {
      alert('Account deletion cancelled');
      return;
    }

    try {
      setSaving(true);
      // In real app, delete account via API
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('Account deleted successfully');
      // Logout and redirect
      navigate('/');
    } catch (error) {
      console.error('Failed to delete account:', error);
      alert('Failed to delete account. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const downloadCertificate = (certificateId: string) => {
    // In real app, download certificate PDF
    alert(`Downloading certificate ${certificateId}...`);
  };

  const shareCertificate = (certificateId: string) => {
    // In real app, share certificate
    alert(`Sharing certificate ${certificateId}...`);
  };

  const getRarityColor = (rarity: Achievement['rarity']) => {
    switch (rarity) {
      case 'common':
        return 'text-gray-600 bg-gray-100';
      case 'rare':
        return 'text-blue-600 bg-blue-100';
      case 'epic':
        return 'text-purple-600 bg-purple-100';
      case 'legendary':
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
            <Button variant="outline" onClick={() => navigate(-1)}>
              <X className="w-4 h-4 mr-2" />
              Close
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardBody className="p-6">
                {/* Profile Picture */}
                <div className="text-center mb-6">
                  <div className="relative inline-block">
                    <Avatar
                      src={profile.avatar}
                      alt={profile.name}
                      size="xl"
                      className="mx-auto"
                    />
                    <button
                      onClick={handleAvatarClick}
                      className="absolute bottom-0 right-0 w-10 h-10 bg-primary-500 hover:bg-primary-600 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mt-4">{profile.name}</h2>
                  <p className="text-gray-600">{profile.email}</p>
                  <Badge variant="primary" className="mt-2 capitalize">
                    {profile.role}
                  </Badge>
                </div>

                {/* Quick Stats */}
                <div className="space-y-3 py-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Member Since</span>
                    <span className="text-sm font-semibold">
                      {formatDate(profile.joinedDate, 'MMM yyyy')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Courses Completed</span>
                    <span className="text-sm font-semibold text-green-600">
                      {profile.stats.coursesCompleted}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Learning Streak</span>
                    <span className="text-sm font-semibold text-orange-600 flex items-center gap-1">
                      <span>🔥</span> {profile.stats.streak} days
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Points</span>
                    <span className="text-sm font-semibold text-primary-600">
                      {formatNumber(profile.stats.points)}
                    </span>
                  </div>
                </div>

                {/* Navigation */}
                <div className="space-y-1 pt-4 border-t">
                  {[
                    { id: 'profile', label: 'Profile', icon: User },
                    { id: 'security', label: 'Security', icon: Shield },
                    { id: 'preferences', label: 'Preferences', icon: Settings },
                    { id: 'achievements', label: 'Achievements', icon: Award },
                    { id: 'certificates', label: 'Certificates', icon: Award },
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={cn(
                          'w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left',
                          activeTab === tab.id
                            ? 'bg-primary-50 text-primary-700 font-semibold'
                            : 'text-gray-700 hover:bg-gray-50'
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'profile' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Personal Information</h2>
                    {!isEditing ? (
                      <Button variant="outline" onClick={handleEditClick}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={handleCancelEdit} disabled={saving}>
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                        <Button onClick={handleSaveProfile} disabled={saving}>
                          {saving ? (
                            <>
                              <Spinner size="sm" className="mr-2" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Save Changes
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name *
                        </label>
                        <Input
                          value={isEditing ? editForm.name : profile.name}
                          onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                          disabled={!isEditing}
                          icon={User}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Address *
                        </label>
                        <Input
                          type="email"
                          value={isEditing ? editForm.email : profile.email}
                          onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                          disabled={!isEditing}
                          icon={Mail}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number
                        </label>
                        <Input
                          type="tel"
                          value={isEditing ? editForm.phone : profile.phone}
                          onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                          disabled={!isEditing}
                          icon={Phone}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Date of Birth
                        </label>
                        <Input
                          type="date"
                          value={isEditing ? editForm.dateOfBirth?.toISOString().split('T')[0] : profile.dateOfBirth?.toISOString().split('T')[0]}
                          onChange={(e) => setEditForm(prev => ({ ...prev, dateOfBirth: new Date(e.target.value) }))}
                          disabled={!isEditing}
                          icon={Calendar}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Location
                        </label>
                        <Input
                          value={isEditing ? editForm.location : profile.location}
                          onChange={(e) => setEditForm(prev => ({ ...prev, location: e.target.value }))}
                          disabled={!isEditing}
                          icon={MapPin}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Website
                        </label>
                        <Input
                          type="url"
                          value={isEditing ? editForm.website : profile.website}
                          onChange={(e) => setEditForm(prev => ({ ...prev, website: e.target.value }))}
                          disabled={!isEditing}
                          icon={Globe}
                        />
                      </div>
                    </div>

                    {/* Bio */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bio
                      </label>
                      <textarea
                        value={isEditing ? editForm.bio : profile.bio}
                        onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                        disabled={!isEditing}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none disabled:bg-gray-50 disabled:text-gray-500"
                        placeholder="Tell us about yourself..."
                      />
                    </div>

                    {/* Social Links */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Links</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            GitHub
                          </label>
                          <Input
                            value={isEditing ? editForm.social.github : profile.social.github}
                            onChange={(e) => setEditForm(prev => ({
                              ...prev,
                              social: { ...prev.social, github: e.target.value }
                            }))}
                            disabled={!isEditing}
                            icon={Github}
                            placeholder="username"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            LinkedIn
                          </label>
                          <Input
                            value={isEditing ? editForm.social.linkedin : profile.social.linkedin}
                            onChange={(e) => setEditForm(prev => ({
                              ...prev,
                              social: { ...prev.social, linkedin: e.target.value }
                            }))}
                            disabled={!isEditing}
                            icon={Linkedin}
                            placeholder="username"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Twitter
                          </label>
                          <Input
                            value={isEditing ? editForm.social.twitter : profile.social.twitter}
                            onChange={(e) => setEditForm(prev => ({
                              ...prev,
                              social: { ...prev.social, twitter: e.target.value }
                            }))}
                            disabled={!isEditing}
                            icon={Twitter}
                            placeholder="username"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                {/* Change Password */}
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold">Change Password</h2>
                  </CardHeader>
                  <CardBody>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Current Password *
                        </label>
                        <div className="relative">
                          <Input
                            type={showPasswords.current ? 'text' : 'password'}
                            value={securityForm.currentPassword}
                            onChange={(e) => setSecurityForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                            icon={Lock}
                            placeholder="Enter current password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          New Password *
                        </label>
                        <div className="relative">
                          <Input
                            type={showPasswords.new ? 'text' : 'password'}
                            value={securityForm.newPassword}
                            onChange={(e) => setSecurityForm(prev => ({ ...prev, newPassword: e.target.value }))}
                            icon={Lock}
                            placeholder="Enter new password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Confirm New Password *
                        </label>
                        <div className="relative">
                          <Input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            value={securityForm.confirmPassword}
                            onChange={(e) => setSecurityForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                            icon={Lock}
                            placeholder="Confirm new password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      <Alert variant="info">
                        <Info className="w-5 h-5" />
                        <span className="text-sm">
                          Password must be at least 8 characters long and include uppercase, lowercase, numbers, and special characters.
                        </span>
                      </Alert>

                      <Button onClick={handleChangePassword} disabled={saving}>
                        {saving ? (
                          <>
                            <Spinner size="sm" className="mr-2" />
                            Changing...
                          </>
                        ) : (
                          'Change Password'
                        )}
                      </Button>
                    </div>
                  </CardBody>
                </Card>

                {/* Two-Factor Authentication */}
                <Card>
                  <CardHeader>
                    <h2 className="text-xl font-bold">Two-Factor Authentication</h2>
                  </CardHeader>
                  <CardBody>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-gray-700 mb-2">
                          Add an extra layer of security to your account
                        </p>
                        <p className="text-sm text-gray-600">
                          Status: <Badge variant="error">Not Enabled</Badge>
                        </p>
                      </div>
                      <Button>Enable 2FA</Button>
                    </div>
                  </CardBody>
                </Card>

                {/* Delete Account */}
                <Card className="border-red-200">
                  <CardHeader>
                    <h2 className="text-xl font-bold text-red-600">Danger Zone</h2>
                  </CardHeader>
                  <CardBody>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 mb-2">Delete Account</p>
                        <p className="text-sm text-gray-600">
                          Once you delete your account, there is no going back. Please be certain.
                        </p>
                      </div>
                      <Button variant="outline" onClick={handleDeleteAccount} className="border-red-300 text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Account
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </div>
            )}

            {activeTab === 'preferences' && (
              <Card>
                <CardHeader>
                  <h2 className="text-xl font-bold">Preferences</h2>
                </CardHeader>
                <CardBody>
                  <div className="space-y-6">
                    {/* Notifications */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                      <div className="space-y-3">
                        {[
                          { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email updates about your courses' },
                          { key: 'pushNotifications', label: 'Push Notifications', description: 'Receive push notifications in your browser' },
                          { key: 'courseUpdates', label: 'Course Updates', description: 'Get notified when courses you\'re enrolled in are updated' },
                          { key: 'weeklyDigest', label: 'Weekly Digest', description: 'Receive a weekly summary of your learning activity' },
                          { key: 'promotions', label: 'Promotions & Offers', description: 'Receive information about new courses and special offers' },
                        ].map(pref => (
                          <div key={pref.key} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{pref.label}</p>
                              <p className="text-sm text-gray-600 mt-1">{pref.description}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={profile.preferences[pref.key as keyof typeof profile.preferences] as boolean}
                                onChange={(e) => handleUpdatePreferences(pref.key, e.target.checked)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Language & Region */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Language & Region</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Language
                          </label>
                          <select
                            value={profile.preferences.language}
                            onChange={(e) => handleUpdatePreferences('language', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="en">English</option>
                            <option value="es">Español</option>
                            <option value="fr">Français</option>
                            <option value="de">Deutsch</option>
                            <option value="zh">中文</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Timezone
                          </label>
                          <select
                            value={profile.preferences.timezone}
                            onChange={(e) => handleUpdatePreferences('timezone', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          >
                            <option value="America/New_York">Eastern Time (ET)</option>
                            <option value="America/Chicago">Central Time (CT)</option>
                            <option value="America/Denver">Mountain Time (MT)</option>
                            <option value="America/Los_Angeles">Pacific Time (PT)</option>
                            <option value="Europe/London">London (GMT)</option>
                            <option value="Europe/Paris">Paris (CET)</option>
                            <option value="Asia/Tokyo">Tokyo (JST)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Appearance */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Appearance</h3>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Theme
                        </label>
                        <div className="grid grid-cols-3 gap-4">
                          {[
                            { value: 'light', label: 'Light', icon: '☀️' },
                            { value: 'dark', label: 'Dark', icon: '🌙' },
                            { value: 'auto', label: 'Auto', icon: '⚙️' },
                          ].map(theme => (
                            <button
                              key={theme.value}
                              onClick={() => handleUpdatePreferences('theme', theme.value)}
                              className={cn(
                                'p-4 border-2 rounded-lg text-center transition-all',
                                profile.preferences.theme === theme.value
                                  ? 'border-primary-500 bg-primary-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              )}
                            >
                              <span className="text-3xl block mb-2">{theme.icon}</span>
                              <span className="text-sm font-medium">{theme.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}

            {activeTab === 'achievements' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Achievements</h2>
                    <Badge variant="primary">
                      {achievements.length} Earned
                    </Badge>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements.map(achievement => (
                      <div
                        key={achievement.id}
                        className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-300 transition-colors"
                      >
                        <div className="flex gap-4">
                          <div className="text-5xl">{achievement.icon}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                              <Badge size="sm" className={getRarityColor(achievement.rarity)}>
                                {achievement.rarity}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                            <p className="text-xs text-gray-500">
                              Earned on {formatDate(achievement.earnedDate)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            )}

            {activeTab === 'certificates' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Certificates</h2>
                    <Badge variant="success">
                      {certificates.length} Earned
                    </Badge>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="space-y-4">
                    {certificates.map(cert => (
                      <div
                        key={cert.id}
                        className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-300 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {cert.courseTitle}
                            </h3>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                Issued {formatDate(cert.issuedDate)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Award className="w-4 h-4" />
                                ID: {cert.credentialId}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => downloadCertificate(cert.id)}
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => shareCertificate(cert.id)}
                            >
                              <Share2 className="w-4 h-4 mr-2" />
                              Share
                            </Button>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Skills Covered:</p>
                          <div className="flex flex-wrap gap-2">
                            {cert.skills.map(skill => (
                              <Badge key={skill} variant="secondary">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardBody>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
