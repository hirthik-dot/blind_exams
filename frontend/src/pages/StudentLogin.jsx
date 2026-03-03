import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import axios from 'axios';
import Layout from '../components/Layout';

const StudentLogin = () => {
    const [studentId, setStudentId] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const webcamRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Clear any previous session
        localStorage.removeItem('student');
    }, []);

    // Helper TTS
    const speak = (text, onEnd) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            if (onEnd) utterance.onend = onEnd;
            window.speechSynthesis.speak(utterance);
        } else {
            if (onEnd) onEnd();
        }
    };

    const handleFaceLogin = async () => {
        setLoading(true);
        setStatus('Verifying face...');

        try {
            const imageSrc = webcamRef.current.getScreenshot();
            const blob = await fetch(imageSrc).then(r => r.blob());

            const formData = new FormData();
            formData.append('image', blob, 'face.jpg');
            formData.append('student_id', studentId);

            const response = await axios.post('http://localhost:5000/api/student/face_login', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                setStatus('Face verified! Login successful.');
                // Save to localStorage for persistence
                localStorage.setItem('student', JSON.stringify(response.data.student));

                speak(`Welcome, ${response.data.student.name}. Loading exam.`, () => {
                    navigate('/student/exam', { state: { student: response.data.student } });
                });
            } else {
                setStatus(`❌ ${response.data.error || 'Login failed'}`);
                speak("Face not recognized. Please try again.");
            }
        } catch (error) {
            setStatus(`❌ Error: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout title="Student Login">
            <div className="max-w-2xl mx-auto">
                <div className="bg-gray-800 p-8 rounded-lg shadow-2xl">
                    <h2 className="text-3xl font-bold text-yellow-400 mb-6 text-center">
                        🎓 Student Face Login
                    </h2>

                    {!showCamera ? (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-300 mb-2 font-semibold">Student ID</label>
                                <input
                                    type="text"
                                    value={studentId}
                                    onChange={(e) => setStudentId(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                                    placeholder="Enter your Student ID"
                                    required
                                />
                            </div>

                            <button
                                onClick={() => setShowCamera(true)}
                                disabled={!studentId}
                                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg text-xl transition-colors disabled:opacity-50"
                            >
                                Continue to Face Verification
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="relative">
                                <Webcam
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    className="w-full rounded-lg"
                                    videoConstraints={{
                                        width: 640,
                                        height: 480,
                                        facingMode: "user"
                                    }}
                                />
                            </div>

                            <div className="flex space-x-4">
                                <button
                                    onClick={() => setShowCamera(false)}
                                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleFaceLogin}
                                    disabled={loading}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
                                >
                                    {loading ? 'Verifying...' : '✓ Verify Face'}
                                </button>
                            </div>
                        </div>
                    )}

                    {status && (
                        <div className={`mt-6 p-4 rounded-lg ${status.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
                            }`}>
                            {status}
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default StudentLogin;
