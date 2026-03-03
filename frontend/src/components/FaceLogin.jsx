import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { loginStudent } from '../utils/api';

const FaceLogin = ({ onLoginSuccess }) => {
    const webcamRef = useRef(null);
    const [status, setStatus] = useState('Idle');

    const captureAndLogin = useCallback(async () => {
        setStatus('Capturing...');
        const imageSrc = webcamRef.current.getScreenshot();

        if (!imageSrc) {
            setStatus('Camera error. Please try again.');
            return;
        }

        // Convert base64 to blob
        const res = await fetch(imageSrc);
        const blob = await res.blob();
        const file = new File([blob], "login.jpg", { type: "image/jpeg" });

        const formData = new FormData();
        formData.append('image', file);

        setStatus('Verifying...');
        try {
            const response = await loginStudent(formData);
            onLoginSuccess(response.data.student);
        } catch (err) {
            console.error(err);
            setStatus('Face not recognized. Try again.');
        }
    }, [webcamRef, onLoginSuccess]);

    return (
        <div className="flex flex-col items-center space-y-4">
            <div className="relative">
                <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="rounded-lg border-4 border-yellow-400 w-full max-w-md"
                    videoConstraints={{
                        width: 1280,
                        height: 720,
                        facingMode: "user"
                    }}
                />
                <div className="absolute top-0 left-0 bg-black bg-opacity-50 text-white p-2 rounded-br-lg">
                    Look at the camera
                </div>
            </div>
            <button
                onClick={captureAndLogin}
                className="bg-yellow-400 text-black px-8 py-4 text-xl font-bold rounded hover:bg-yellow-500 focus:ring-4 focus:ring-yellow-200 transition-colors"
                aria-label="Capture photo to login"
            >
                Capture & Login
            </button>
            <p className="text-xl font-semibold" role="alert" aria-live="assertive">{status}</p>
        </div>
    );
};

export default FaceLogin;
