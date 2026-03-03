import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import RegisterStudent from '../components/RegisterStudent';
import CreateExam from '../components/CreateExam';
import ViewResults from '../components/ViewResults';

const AdminDashboard = ({ admin }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({ total_students: 0, active_exams: 0 });
    const navigate = useNavigate();

    // Assignment State
    const [assignStudentId, setAssignStudentId] = useState('');
    const [assignExamId, setAssignExamId] = useState('');
    const [assignStatus, setAssignStatus] = useState('');

    const handleAssign = async () => {
        try {
            setAssignStatus('Assigning...');
            await axios.post('http://localhost:5000/api/admin/assign_exam', {
                student_id: assignStudentId,
                exam_id: assignExamId
            });
            setAssignStatus(`Success! Exam ${assignExamId} assigned to ${assignStudentId}`);
            setAssignStudentId('');
            setAssignExamId('');
        } catch (error) {
            setAssignStatus('Error: ' + (error.response?.data?.error || error.message));
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/stats');
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleLogout = () => {
        navigate('/');
    };

    return (
        <Layout title={`Admin Dashboard - Welcome ${admin.username}`}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center bg-gray-800 p-6 rounded-lg">
                    <div>
                        <h2 className="text-2xl font-bold text-yellow-400">Admin Control Panel</h2>
                        <p className="text-gray-400">Manage students, exams, and results</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Logout
                    </button>
                </div>

                {/* Navigation Tabs */}
                <div className="flex space-x-4 bg-gray-800 p-4 rounded-lg overflow-x-auto">
                    {[
                        { id: 'overview', label: '📊 Overview', icon: '📊' },
                        { id: 'register', label: '👤 Register Student', icon: '👤' },
                        { id: 'exam', label: '📝 Create Exam', icon: '📝' },
                        { id: 'assign', label: '🔗 Assign Exam', icon: '🔗' },
                        { id: 'results', label: '📈 View Results', icon: '📈' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-3 rounded-lg font-semibold transition-all ${activeTab === tab.id
                                ? 'bg-yellow-500 text-black'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="bg-gray-800 p-6 rounded-lg min-h-[500px]">
                    {activeTab === 'overview' && (
                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold text-white mb-4">System Overview</h3>
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="bg-blue-900 p-6 rounded-lg">
                                    <div className="text-4xl mb-2">👨‍🎓</div>
                                    <h4 className="text-xl font-bold text-blue-300">Total Students</h4>
                                    <p className="text-3xl font-bold text-white mt-2">{stats.total_students}</p>
                                </div>
                                <div className="bg-green-900 p-6 rounded-lg">
                                    <div className="text-4xl mb-2">📝</div>
                                    <h4 className="text-xl font-bold text-green-300">Active Exams</h4>
                                    <p className="text-3xl font-bold text-white mt-2">{stats.active_exams}</p>
                                </div>
                                <div className="bg-purple-900 p-6 rounded-lg">
                                    <div className="text-4xl mb-2">✅</div>
                                    <h4 className="text-xl font-bold text-purple-300">Completed</h4>
                                    <p className="text-3xl font-bold text-white mt-2">0</p>
                                </div>
                            </div>

                            <div className="mt-8 bg-gray-700 p-6 rounded-lg">
                                <h4 className="text-xl font-bold text-yellow-400 mb-4">Quick Actions</h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setActiveTab('register')}
                                        className="bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg font-semibold transition-colors"
                                    >
                                        Register New Student
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('exam')}
                                        className="bg-green-600 hover:bg-green-700 text-white py-4 rounded-lg font-semibold transition-colors"
                                    >
                                        Create New Exam
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'register' && <RegisterStudent />}
                    {activeTab === 'exam' && <CreateExam />}
                    {activeTab === 'assign' && (
                        <div className="bg-gray-700 p-6 rounded-lg text-white">
                            <h3 className="text-xl font-bold mb-4">Assign Exam to Student</h3>
                            <form onSubmit={(e) => { e.preventDefault(); handleAssign(); }} className="space-y-4 max-w-md">
                                <div>
                                    <label className="block mb-2">Student ID</label>
                                    <input
                                        type="text"
                                        value={assignStudentId}
                                        onChange={(e) => setAssignStudentId(e.target.value)}
                                        className="w-full p-2 rounded text-black"
                                        placeholder="e.g. STU123"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block mb-2">Exam ID</label>
                                    <input
                                        type="text"
                                        value={assignExamId}
                                        onChange={(e) => setAssignExamId(e.target.value)}
                                        className="w-full p-2 rounded text-black"
                                        placeholder="e.g. E02"
                                        required
                                    />
                                </div>
                                <button type="submit" className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded font-bold">
                                    Assign Exam
                                </button>
                                {assignStatus && <p className="mt-4 text-yellow-300">{assignStatus}</p>}
                            </form>
                        </div>
                    )}
                    {activeTab === 'results' && <ViewResults />}
                </div>
            </div>
        </Layout>
    );
};

export default AdminDashboard;
