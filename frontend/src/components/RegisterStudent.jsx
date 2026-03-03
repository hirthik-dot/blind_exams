import React, { useState, useRef } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';

const RegisterStudent = () => {
    const [studentId, setStudentId] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [embedding, setEmbedding] = useState(null);
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const webcamRef = useRef(null);

    const captureEmbedding = async () => {
        setLoading(true);
        setStatus('Detecting face and extracting embedding...');

        try {
            // Get current frame from webcam
            const imageSrc = webcamRef.current.getScreenshot();

            // Convert base64 to blob
            const blob = await fetch(imageSrc).then(r => r.blob());

            // Send to backend to extract embedding
            const formData = new FormData();
            formData.append('image', blob, 'face.jpg');

            const response = await axios.post('http://localhost:5000/api/admin/extract_embedding', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.success) {
                setEmbedding(response.data.embedding);
                setStatus('✅ Face embedding captured! (512 dimensions)');
            } else {
                setStatus(`❌ ${response.data.error}`);
            }
        } catch (error) {
            setStatus(`❌ Error: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!embedding) {
            setStatus('Please capture face embedding first');
            return;
        }

        setLoading(true);
        setStatus('Registering student...');

        try {
            const response = await axios.post('http://localhost:5000/api/admin/register_student', {
                student_id: studentId,
                name: name,
                email: email,
                embedding: embedding
            });

            setStatus(`✅ ${response.data.message}`);
            // Reset form
            setStudentId('');
            setName('');
            setEmail('');
            setEmbedding(null);
        } catch (error) {
            setStatus(`❌ Error: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">Register New Student</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-gray-300 mb-2 font-semibold">Student ID</label>
                    <input
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                        placeholder="e.g., STU001"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-300 mb-2 font-semibold">Full Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                        placeholder="e.g., John Doe"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-300 mb-2 font-semibold">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                        placeholder="e.g., john@example.com"
                        required
                    />
                </div>

                <div>
                    <label className="block text-gray-300 mb-2 font-semibold">Face Recognition</label>

                    <div className="space-y-4">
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
                            {embedding && (
                                <div className="absolute top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg font-bold">
                                    ✓ Embedding Captured
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={captureEmbedding}
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : '🔍 Capture Face Embedding'}
                        </button>

                        {embedding && (
                            <div className="bg-gray-700 p-4 rounded-lg">
                                <p className="text-green-400 font-semibold">
                                    ✅ Face embedding extracted: {embedding.length} dimensions
                                </p>
                                <p className="text-gray-400 text-sm mt-2">
                                    Embedding preview: [{embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {status && (
                    <div className={`p-4 rounded-lg ${status.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
                        }`}>
                        {status}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || !embedding}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg text-xl transition-colors disabled:opacity-50"
                >
                    {loading ? 'Registering...' : 'Register Student'}
                </button>
            </form>
        </div>
    );
};

export default RegisterStudent;
