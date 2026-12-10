import React, { useEffect, useState } from 'react';
import { request, updateProfile, uploadGalleryPost } from './api/request.js';
import Header from './components/Header.jsx';
import Toast from './components/Toast.jsx';
import OverviewPage from './pages/OverviewPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DoctorsPage from './pages/DoctorsPage.jsx';
import AwarenessPage from './pages/AwarenessPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import DoctorHomePage from './pages/DoctorHomePage.jsx';
import AdminPatientsPage from './pages/AdminPatientsPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import DoctorPatientsSection from './components/dashboard/DoctorPatientsSection.jsx';

function readSavedSession() {
    const savedSession = JSON.parse(localStorage.getItem('hh_session') || 'null');
    if (!savedSession?.user) return savedSession;

    const safeSession = {
        token: savedSession.token,
        user: {
            id: savedSession.user.id,
            name: savedSession.user.name,
            email: savedSession.user.email,
            role: savedSession.user.role,
        },
    };
    localStorage.setItem('hh_session', JSON.stringify(safeSession));
    return safeSession;
}

export default function App() {
    const [session, setSession] = useState(readSavedSession);
    const [page, setPage] = useState(() => {
        const savedSession = readSavedSession();
        return savedSession?.user?.role === 'doctor' ? 'overview' : savedSession ? 'dashboard' : 'overview';
    });
    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [records, setRecords] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [articles, setArticles] = useState([]);
    const [galleryPosts, setGalleryPosts] = useState([]);
    const [users, setUsers] = useState([]);
    const [patients, setPatients] = useState([]);
    const [slots, setSlots] = useState([]);
    const [profile, setProfile] = useState(null);
    const [message, setMessage] = useState('');
    const [authMode, setAuthMode] = useState('login');
    const [form, setForm] = useState({});
    const role = session?.user?.role;
    const token = session?.token || '';

    function update(field, value) {
        setForm((currentForm) => ({ ...currentForm, [field]: value }));
    }

    function notify(text) {
        setMessage(text);
        setTimeout(() => setMessage(''), 4500);
    }

    async function loadData() {
        try {
            const [doctorList, articleList] = await Promise.all([
                request('doctors'),
                request('articles'),
            ]);
            setDoctors(doctorList);
            setArticles(articleList);

            try {
                setGalleryPosts(await request('gallery'));
            } catch (error) {
                notify(error.message);
            }

            if (!session) return;

            const jobs = [
                ['profile', setProfile],
                ['appointments', setAppointments],
                ['records', setRecords],
                ['prescriptions', setPrescriptions],
                ['slots', setSlots],
            ];
            if (role === 'admin' || role === 'doctor') jobs.push(['users', setUsers]);
            if (role === 'doctor') jobs.push(['patients', setPatients]);

            await Promise.all(jobs.map(async ([name, setData]) => {
                try {
                    setData(await request(name, {}, token));
                } catch (error) {
                    notify(error.message);
                }
            }));
        } catch (error) {
            notify(error.message);
        }
    }

    useEffect(() => {
        loadData();
    }, [session]);

    async function submit(action, data = form, successMessage) {
        try {
            const result = await request(action, data, token);
            notify(successMessage || 'Saved successfully');
            setForm({});
            await loadData();
            return result;
        } catch (error) {
            notify(error.message);
        }
    }

    async function saveProfile(data) {
        try {
            const updatedProfile = await updateProfile(data, token);
            setProfile(updatedProfile);
            await loadData();
            notify('Profile updated successfully');
            return updatedProfile;
        } catch (error) {
            notify(error.message);
            return null;
        }
    }

    async function createGalleryPost(data) {
        let result;
        try {
            result = await uploadGalleryPost(data, token);
        } catch (error) {
            notify(error.message);
            return null;
        }

        try {
            setGalleryPosts(await request('gallery'));
        } catch (error) {
            notify(`Post published, but the gallery could not refresh: ${error.message}`);
            return result;
        }
        notify('Gallery post published');
        return result;
    }

    async function deleteGalleryPost(post) {
        if (!window.confirm(`Delete "${post.title}" from the gallery?`)) return;

        let result;
        try {
            result = await request('gallery_delete', { id: post.id }, token);
        } catch (error) {
            notify(error.message);
            return;
        }

        try {
            setGalleryPosts(await request('gallery'));
        } catch (error) {
            notify(`${result.warning || 'Post deleted'}, but the gallery could not refresh: ${error.message}`);
            return;
        }
        notify(result.warning || 'Gallery post deleted');
    }

    async function deleteUser(user) {
        const relatedData = user.role === 'doctor'
            ? 'appointments, availability slots, medical records, and prescriptions'
            : 'appointments, medical records, and prescriptions';
        const confirmed = window.confirm(
            `Permanently delete ${user.name}? This also deletes their ${relatedData}. This cannot be undone.`,
        );
        if (!confirmed) return;

        try {
            const result = await request('user_delete', { id: user.id }, token);
            notify(result.warning || `${user.role === 'doctor' ? 'Doctor' : 'Patient'} deleted`);
            await loadData();
        } catch (error) {
            notify(error.message);
        }
    }

    async function updateDoctor(doctor) {
        try {
            await request('doctor_update', doctor, token);
            notify('Doctor updated successfully');
            await loadData();
            return true;
        } catch (error) {
            notify(error.message);
            return false;
        }
    }

    async function login(event) {
        event.preventDefault();
        try {
            const newSession = await request(authMode, form);
            localStorage.setItem('hh_session', JSON.stringify(newSession));
            setSession(newSession);
            setPage(newSession.user.role === 'doctor' ? 'overview' : 'dashboard');
            setForm({});
        } catch (error) {
            notify(error.message);
        }
    }

    function logout() {
        localStorage.removeItem('hh_session');
        setSession(null);
        setPage('overview');
    }

    function toggleAuthMode() {
        setAuthMode(authMode === 'login' ? 'register' : 'login');
        setForm({});
    }

    function openLogin() {
        setAuthMode('login');
        setPage('auth');
    }

    function openRegister() {
        setAuthMode('register');
        setForm({});
        setPage('auth');
    }

    function bookAppointment(doctor) {
        if (!session) {
            setPage('auth');
            return;
        }
        if (role !== 'patient') {
            notify('Only patients can book appointments');
            return;
        }
        setPage('dashboard');
        update('doctor_id', String(doctor.id));
    }

    function renderPage() {
        if (page === 'overview') {
            if (role === 'doctor') {
                return (
                    <DoctorHomePage
                        session={session}
                        profile={profile}
                        appointments={appointments}
                        patients={patients}
                        slots={slots}
                        onNavigate={setPage}
                        onSubmit={submit}
                    />
                );
            }
            return <OverviewPage onNavigate={setPage} hasSession={Boolean(session)} />;
        }
        if (page === 'auth' && !session) {
            return (
                <AuthPage
                    authMode={authMode} form={form} update={update}
                    onSubmit={login} onToggleMode={toggleAuthMode}
                />
            );
        }
        if (page === 'doctors' && role !== 'doctor') {
            const listedDoctors = role === 'admin'
                ? users.filter((user) => user.role === 'doctor')
                : doctors;
            return (
                <DoctorsPage
                    doctors={listedDoctors}
                    onBookAppointment={bookAppointment}
                    isAdmin={role === 'admin'}
                    onDeleteUser={deleteUser}
                    onUpdateDoctor={updateDoctor}
                    form={form}
                    update={update}
                    onSubmit={submit}
                />
            );
        }
        if (page === 'doctors' && role === 'doctor') {
            return (
                <main>
                    <DoctorPatientsSection patients={patients} />
                </main>
            );
        }
        if (page === 'patients' && role === 'admin') {
            return (
                <AdminPatientsPage
                    users={users}
                    form={form}
                    update={update}
                    onSubmit={submit}
                    onDeleteUser={deleteUser}
                />
            );
        }
        if (page === 'patients' && role === 'doctor') {
            return (
                <main>
                    <DoctorPatientsSection patients={patients} />
                </main>
            );
        }
        if (page === 'awareness') {
            return (
                <AwarenessPage
                    articles={articles}
                    isAdmin={role === 'admin'}
                    form={form}
                    update={update}
                    onSubmit={submit}
                />
            );
        }
        if (page === 'gallery') {
            return (
                <GalleryPage
                    posts={galleryPosts}
                    isAdmin={role === 'admin'}
                    onUpload={createGalleryPost}
                    onDelete={deleteGalleryPost}
                />
            );
        }
        if (page === 'profile' && session) {
            return <ProfilePage profile={profile} onSave={saveProfile} />;
        }
        if (page === 'dashboard' && session) {
            return (
                <DashboardPage
                    session={session} role={role} doctors={doctors} appointments={appointments}
                    records={records} prescriptions={prescriptions} users={users} patients={patients}
                    slots={slots}
                    form={form} update={update} onSubmit={submit} onNavigate={setPage}
                />
            );
        }
        return null;
    }

    return (
        <>
            <Header
                session={session}
                page={page}
                onNavigate={setPage}
                onLogin={openLogin}
                onRegister={openRegister}
                onLogout={logout}
            />
            <Toast message={message} />
            <div key={page} className="page-transition">
                {renderPage()}
            </div>
            <footer>
                ♥ Healing Hearts &amp; Mind
                <span>© {new Date().getFullYear()} · Healthcare Management System · Educational project</span>
            </footer>
        </>
    );
}
