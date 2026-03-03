import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-8">
            <div className="max-w-4xl w-full">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-6xl font-bold text-yellow-400 mb-4">
                        🎓 Voice Exam System
                    </h1>
                    <p className="text-2xl text-gray-300">
                        AI-Powered Voice-Based Examination for Blind Students
                    </p>
                </div>

                {/* Cards */}
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Student Card */}
                    <div className="bg-gray-800 rounded-2xl p-8 border-4 border-blue-500 hover:border-blue-400 transition-all transform hover:scale-105 cursor-pointer"
                        onClick={() => navigate('/student')}>
                        <div className="text-center">
                            <div className="text-6xl mb-4">👨‍🎓</div>
                            <h2 className="text-3xl font-bold text-blue-400 mb-4">Student Portal</h2>
                            <p className="text-gray-300 mb-6">
                                Login with face recognition and take voice-controlled exams
                            </p>
                            <ul className="text-left text-gray-400 space-y-2 mb-6">
                                <li>✓ Face Recognition Login</li>
                                <li>✓ Voice-Only Navigation</li>
                                <li>✓ Text-to-Speech Questions</li>
                                <li>✓ Speech-to-Text Answers</li>
                                <li>✓ AI-Powered Evaluation</li>
                            </ul>
                            <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-full text-xl transition-colors">
                                Enter as Student
                            </button>
                        </div>
                    </div>

                    {/* Admin Card */}
                    <div className="bg-gray-800 rounded-2xl p-8 border-4 border-yellow-500 hover:border-yellow-400 transition-all transform hover:scale-105 cursor-pointer"
                        onClick={() => navigate('/admin/login')}>
                        <div className="text-center">
                            <div className="text-6xl mb-4">👨‍💼</div>
                            <h2 className="text-3xl font-bold text-yellow-400 mb-4">Admin Portal</h2>
                            <p className="text-gray-300 mb-6">
                                Manage students, create exams, and view results
                            </p>
                            <ul className="text-left text-gray-400 space-y-2 mb-6">
                                <li>✓ Register Students</li>
                                <li>✓ Upload Exam Questions</li>
                                <li>✓ Set Reference Answers</li>
                                <li>✓ Schedule Exams</li>
                                <li>✓ View Results & Analytics</li>
                            </ul>
                            <button className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-8 rounded-full text-xl transition-colors">
                                Enter as Admin
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-12 text-gray-500">
                    <p>Powered by AI: FaceNet • Whisper • Edge-TTS • SBERT</p>
                </div>
            </div>
        </div>
    );
};

export default HomePage;
