import React, { useState, useEffect, useRef } from 'react';
import { playAudio, startRecording, stopRecording } from '../utils/audio';
import { getExamQuestion, submitAnswer } from '../utils/api';

const STATES = {
    IDLE: 'IDLE',
    INSTRUCTIONS: 'INSTRUCTIONS',
    QUESTION_READ: 'QUESTION_READ',
    WAITING_FOR_ANSWER: 'WAITING_FOR_ANSWER',
    CONFIRM_ANSWER: 'CONFIRM_ANSWER',
    FINISHED: 'FINISHED'
};

const VoiceController = ({ examId, studentId }) => {
    const [state, setState] = useState(STATES.IDLE);
    const [currentQ, setCurrentQ] = useState(1);
    const [questionData, setQuestionData] = useState(null);
    const [transcribedText, setTranscribedText] = useState('');

    // Refs for audio handling
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    // --- STATE EFFECT HANDLERS ---

    useEffect(() => {
        switch (state) {
            case STATES.INSTRUCTIONS:
                playInstructions();
                break;

            case STATES.QUESTION_READ:
                fetchAndReadQuestion();
                break;

            case STATES.WAITING_FOR_ANSWER:
                startListening();
                break;

            case STATES.CONFIRM_ANSWER:
                // Already handled in stopListening callback usually, 
                // but we can add TTS confirmation here
                break;
        }
    }, [state]);

    // --- ACTIONS ---

    const playInstructions = async () => {
        console.log("Playing instructions...");
        // Ideally fetch instructions TTS from backend
        // For now, simulate delay
        setTimeout(() => {
            console.log("Instructions finished.");
            setState(STATES.QUESTION_READ);
        }, 2000);
    };

    const fetchAndReadQuestion = async () => {
        try {
            console.log(`Fetching Question ${currentQ}...`);
            const res = await getExamQuestion(examId, currentQ);
            setQuestionData(res.data);

            console.log("playing audio:", "http://localhost:5000" + res.data.audio_url);
            await playAudio("http://localhost:5000" + res.data.audio_url);

            // Auto-transition to listening
            setState(STATES.WAITING_FOR_ANSWER);
        } catch (err) {
            console.error("Failed to load question", err);
            // If 404, maybe exam finished?
            if (err.response && err.response.status === 404) {
                setState(STATES.FINISHED);
            }
        }
    };

    const startListening = async () => {
        console.log("Listening...");
        const { mediaRecorder, audioChunks } = await startRecording();
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = audioChunks; // This needs to be the array ref that gets populated

        // Automatically stop after 10 seconds for demo
        setTimeout(() => {
            stopListening();
        }, 10000);
    };

    const stopListening = async () => {
        if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') return;

        console.log("Stopping recording...");
        // We need to pass the specific chunks array that was being computed
        // But our startRecording returns chunks that get populated via event listener
        // So we just need to wait a tick for the stop event to process

        const audioFile = await stopRecording(mediaRecorderRef.current, audioChunksRef.current);

        console.log("Submitting answer...");
        const formData = new FormData();
        formData.append('audio', audioFile);
        formData.append('exam_id', examId);
        formData.append('student_id', studentId);
        formData.append('question_number', currentQ);

        try {
            const res = await submitAnswer(formData);
            setTranscribedText(res.data.transcribed_text);
            setState(STATES.CONFIRM_ANSWER);

            // Auto advance after short delay (simulating confirmation)
            setTimeout(() => {
                setCurrentQ(q => q + 1);
                setState(STATES.QUESTION_READ);
            }, 5000);

        } catch (e) {
            console.error("Submission failed", e);
        }
    };

    // --- UI RENDER ---

    return (
        <div className="flex flex-col items-center justify-center h-full text-yellow-400">
            <h1 className="text-6xl font-bold mb-8">{state.replace(/_/g, ' ')}</h1>

            {state === STATES.QUESTION_READ && questionData && (
                <div className="text-2xl text-white text-center p-8 bg-gray-800 rounded max-w-2xl">
                    <p className="text-gray-400 mb-2">Question {currentQ}</p>
                    <p className="mt-4 text-3xl">{questionData.question.question_text}</p>
                </div>
            )}

            {state === STATES.IDLE && (
                <button
                    onClick={() => setState(STATES.INSTRUCTIONS)}
                    className="bg-yellow-400 text-black px-12 py-6 text-2xl font-bold rounded-full hover:bg-yellow-500 transition transform hover:scale-105"
                >
                    START VOICE EXAM
                </button>
            )}

            {state === STATES.WAITING_FOR_ANSWER && (
                <div className="animate-pulse w-48 h-48 bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-500/50">
                    <span className="text-white text-2xl font-bold">LISTENING...</span>
                </div>
            )}

            {state === STATES.CONFIRM_ANSWER && (
                <div className="mt-8 p-6 bg-green-900 rounded-lg max-w-2xl">
                    <h3 className="text-xl text-green-300 mb-2">You said:</h3>
                    <p className="text-white text-lg italic">"{transcribedText}"</p>
                    <p className="text-gray-400 mt-4 text-sm">Proceeding to next question...</p>
                </div>
            )}

            {state === STATES.FINISHED && (
                <div className="text-center">
                    <h2 className="text-4xl text-green-400 mb-4">Exam Complete!</h2>
                    <p className="text-white">Thank you for participating.</p>
                </div>
            )}
        </div>
    );
};

export default VoiceController;
