import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';

const StudentExam = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // Load student from state OR localStorage
    let student = location.state?.student;
    if (!student) {
        try {
            const saved = localStorage.getItem('student');
            if (saved) student = JSON.parse(saved);
        } catch (e) {
            console.error("Session load error", e);
        }
    }

    // --- State Machine ---
    const [gameState, setGameState] = useState('INIT'); // INIT, READY, INSTRUCTIONS, QUESTION_READING, ANSWER_RECORDING, ANSWER_PROCESSING, ANSWER_CONFIRMATION, SUBMITTING, COMPLETED
    const [examData, setExamData] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [transcribedAnswer, setTranscribedAnswer] = useState('');
    const [status, setStatus] = useState('Initializing...');

    // --- Audio Refs ---
    const audioRef = useRef(new Audio());
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const recognitionRef = useRef(null);

    // --- TTS Helper ---
    const speak = (text, onEnd) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.onend = onEnd;
            window.speechSynthesis.speak(utterance);
        } else {
            console.error("TTS not supported");
            if (onEnd) onEnd();
        }
    };

    // --- 1. Initialize & Fetch Exam ---
    useEffect(() => {
        if (!student) {
            navigate('/student');
            return;
        }

        const fetchExamData = async () => {
            try {
                setStatus('Fetching exam data...');
                const listRes = await axios.get(`http://localhost:5000/api/exam/list?student_id=${student.student_id}`);
                const exams = listRes.data.exams;

                if (!exams || exams.length === 0) {
                    setStatus('No exams available.');
                    return;
                }

                const exam = exams[0];
                const qRes = await axios.get(`http://localhost:5000/api/exam/${exam.exam_id}/questions`);
                const qs = qRes.data.questions;

                if (!qs || qs.length === 0) {
                    setStatus('Exam has no questions.');
                    return;
                }

                setExamData(exam);
                setQuestions(qs);
                setGameState('READY');
                setStatus('Exam loaded. Click Start to begin.');
            } catch (error) {
                setStatus(`Error: ${error.message}`);
            }
        };

        fetchExamData();

        return () => {
            window.speechSynthesis.cancel();
            if (audioRef.current) audioRef.current.pause();
            if (recognitionRef.current) recognitionRef.current.abort();
        };
    }, []);

    useEffect(() => { console.log("Code Version: 2.5 (Fixes Applied)"); }, []);

    // --- 7. Completion ---
    const finishExam = () => {
        setGameState('COMPLETED');
        setStatus('Exam Completed!');
        speak("Exam completed. Thank you. Redirecting to home.", () => {
            setTimeout(() => navigate('/'), 3000);
        });
    };

    // --- 6. Submit Answer ---
    const submitFinalAnswer = async (text) => {
        setGameState('SUBMITTING');
        setStatus('Submitting...');
        try {
            // Ensure student is valid
            if (!student) {
                console.error("Student session missing!");
                speak("Session expired. Please login again.", () => navigate('/student'));
                return;
            }

            // Recover state if missing
            let questionToSubmit = currentQuestion;
            if (!questionToSubmit && questions && questions[currentQuestionIndex]) {
                console.warn("Recovering state from index:", currentQuestionIndex);
                questionToSubmit = questions[currentQuestionIndex];
                setCurrentQuestion(questionToSubmit);
            }

            if (!questionToSubmit) {
                console.error("Invalid state: No current question found even after recovery");
                speak("Error. Exam state lost. Reloading question.", () => startQuestion(currentQuestionIndex));
                return;
            }

            const payload = {
                exam_id: examData.exam_id,
                student_id: student.student_id,
                question_number: questionToSubmit.question_number,
                answer_text: text || "" // Ensure string
            };
            console.log("Submitting Payload:", payload);

            await axios.post('http://localhost:5000/api/exam/submit_answer_text', payload);

            // Move to next question
            startQuestion(currentQuestionIndex + 1);

        } catch (err) {
            console.error("Submit Error:", err);
            const reason = err.response?.data?.error || err.message;
            setStatus(`Submit Error: ${reason}. Retrying...`);
            speak(`Error submitting: ${reason}. Trying again.`, () => confirmAnswer(text));
        }
    };

    // --- 5. Processing & Confirmation ---
    const processAnswer = async (audioBlob) => {
        setGameState('ANSWER_PROCESSING');
        setStatus('Processing answer...');

        const formData = new FormData();
        formData.append('audio', audioBlob, 'answer.wav');

        try {
            const res = await axios.post('http://localhost:5000/api/exam/transcribe', formData);
            if (res.data.success) {
                const text = res.data.text;
                setTranscribedAnswer(text);
                confirmAnswer(text);
            } else {
                speak("I didn't catch that. Let's try again.", () => playBeepAndRecord());
            }
        } catch (err) {
            speak("Error processing audio. Let's try again.", () => playBeepAndRecord());
        }
    };

    // --- 4. Recording Phase ---
    const playBeepAndRecord = () => {
        // Simple beep
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        osc.connect(ctx.destination);
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);

        setTimeout(() => {
            startRecording();
        }, 300);
    };

    // --- 3. Question Phase ---
    const startQuestion = (index) => {
        if (index >= questions.length) {
            finishExam();
            return;
        }

        setGameState('QUESTION_READING');
        setCurrentQuestionIndex(index);
        const question = questions[index];
        setCurrentQuestion(question);
        setStatus(`Question ${index + 1}: Reading...`);

        // Fetch audio for question
        const audioUrl = `http://localhost:5000/api/exam/get_question/${question.exam_id}/${question.question_number}`;

        // We need to fetch the question details first to ensure audio is generated
        axios.get(audioUrl).then(res => {
            // Append timestamp to prevent caching old/empty files
            const serverAudioUrl = `http://localhost:5000${res.data.audio_url}?t=${new Date().getTime()}`;
            audioRef.current.src = serverAudioUrl;

            // Explicitly handle loading error
            audioRef.current.onerror = () => {
                console.error("Audio failed to load");
                speak(`Question ${index + 1}. ${question.question_text}. Please speak your answer after the beep.`, () => {
                    playBeepAndRecord();
                });
            };

            audioRef.current.play().catch(e => {
                console.error("Play error", e);
                // Fallback immediately
                speak(`Question ${index + 1}. ${question.question_text}. Please speak your answer after the beep.`, () => {
                    playBeepAndRecord();
                });
            });

            audioRef.current.onended = () => {
                speak("Please speak your answer after the beep.", () => {
                    playBeepAndRecord();
                });
            };
        }).catch(err => {
            // Fallback to browser TTS if server fails
            speak(`Question ${index + 1}. ${question.question_text}. Please speak your answer after the beep.`, () => {
                playBeepAndRecord();
            });
        });
    };

    const startRecording = async () => {
        setGameState('ANSWER_RECORDING');
        setStatus('Listening... (Speak now for 10s)');
        setTranscribedAnswer('');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
                processAnswer(blob);

                // Stop tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();

            // Record for 10 seconds (can be made dynamic or stop with silence)
            // For now, fixed duration is safer for MVP
            setTimeout(() => {
                if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                    mediaRecorderRef.current.stop();
                }
            }, 10000);

        } catch (err) {
            console.error("Mic error:", err);
            setStatus("Microphone access denied.");
            speak("Microphone error. Please allow access.", () => startQuestion(currentQuestionIndex));
        }
    };

    // --- Helper: Command Listener ---
    const listenForCommand = (commands, callback) => {
        if (!('webkitSpeechRecognition' in window)) {
            setStatus("Browser doesn't support Speech Recognition (Use Chrome/Edge).");
            return;
        }

        setStatus(`Listening for: "${commands.join('" or "')}"...`);

        // Stop any previous instances
        if (recognitionRef.current) {
            try { recognitionRef.current.abort(); } catch (e) { }
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            console.log("🎤 Recognition started");
            setStatus(`🎤 Listening... Say "${commands.join('" or "')}"`);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase().trim();
            console.log("Command heard:", transcript);
            setStatus(`Heard: "${transcript}"`);

            // Fuzzy match
            const matched = commands.find(c => transcript.includes(c));
            if (matched) {
                console.log("Matched command:", matched);
                callback(matched);
            } else {
                console.warn("Command not recognized");
                speak("I heard " + transcript + ". Please say " + commands.join(" or "), () => {
                    try { recognition.start(); } catch (e) { }
                });
            }
        };

        recognition.onerror = (e) => {
            console.error("Recog error detected:", e.error);

            if (e.error === 'network' || e.error === 'aborted') {
                console.warn("Browser Speech API failed. Switching to Backend Whisper...");
                setStatus("Network error. Switching to robust mode...");
                recognition.abort();

                // Fallback to Backend Whisper for commands
                listenForCommandViaWhisper(commands, callback);
                return;
            }

            setStatus(`Speech Error: ${e.error}`);

            if (e.error === 'no-speech') {
                speak("I didn't hear anything. Please say a command.", () => {
                    try { recognition.start(); } catch (e) { }
                });
            } else if (e.error === 'network') {
                console.warn("Network error in speech recognition, retrying...");
                setStatus("Network glitch. Retrying...");
                // Retry after a short delay
                setTimeout(() => {
                    try { recognition.start(); } catch (e) { }
                }, 1000);
            } else if (e.error === 'not-allowed') {
                speak("Microphone access denied. Please allow microphone access.");
            } else {
                // For other errors, retry once or let user click
                setTimeout(() => {
                    try { recognition.start(); } catch (e) { }
                }, 1000);
            }
        };

        recognition.onend = () => {
            console.log("Recognition ended");
        };

        recognitionRef.current = recognition;
        try {
            recognition.start();
        } catch (e) {
            console.error("Start error", e);
            listenForCommandViaWhisper(commands, callback);
        }
    };

    // --- Helper: Command via Whisper (Robust Fallback) ---
    const listenForCommandViaWhisper = async (commands, callback) => {
        setStatus(`🎤 Listening (Robust Mode)... Say "${commands.join('" or "')}"`);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            const chunks = [];

            mediaRecorder.ondataavailable = e => chunks.push(e.data);

            mediaRecorder.onstop = async () => {
                const blob = new Blob(chunks, { type: 'audio/wav' });
                setStatus("Processing command...");

                const formData = new FormData();
                formData.append('audio', blob, 'command.wav');

                try {
                    const res = await axios.post('http://localhost:5000/api/exam/transcribe', formData);
                    if (res.data.success) {
                        const transcript = res.data.text.toLowerCase().trim().replace(/[.,!?;:]/g, '');
                        console.log("Whisper Command:", transcript);
                        setStatus(`Heard: "${transcript}"`);

                        const matched = commands.find(c => transcript.includes(c));

                        // Strict check to ensure we don't match random chatter
                        if (matched) {
                            console.log("Matched command:", matched);
                            callback(matched);
                        } else {
                            if (transcript.length < 2) {
                                speak("I didn't hear anything. Please say " + commands.join(" or "), () => {
                                    listenForCommandViaWhisper(commands, callback);
                                });
                            } else {
                                speak("I heard " + transcript + ". Please say " + commands.join(" or "), () => {
                                    listenForCommandViaWhisper(commands, callback);
                                });
                            }
                        }
                    }
                } catch (err) {
                    console.error("Whisper error:", err);
                    speak("Error processing command. Trying again.", () => listenForCommandViaWhisper(commands, callback));
                }

                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            // Record for 3 seconds for commands
            setTimeout(() => {
                if (mediaRecorder.state === 'recording') mediaRecorder.stop();
            }, 3000);

        } catch (err) {
            console.error("Mic error fallback:", err);
            setStatus("Microphone error.");
        }
    };

    const confirmAnswer = (text) => {
        setGameState('ANSWER_CONFIRMATION');
        setStatus(`You said: "${text}"`);

        speak(`You said: ${text}. Say Submit to continue, or Repeat to record again.`, () => {
            listenForCommandViaWhisper(['submit', 'repeat', 'next', 'continue'], (cmd) => {
                if (cmd === 'submit' || cmd === 'next' || cmd === 'continue') {
                    // Slight delay to ensure audio resources are freed and state is stable
                    setTimeout(() => {
                        console.log("Voice submitting:", text);
                        submitFinalAnswer(text);
                    }, 200);
                } else {
                    playBeepAndRecord(); // Retry
                }
            });
        });
    };

    // --- 2. Instructions Phase ---
    const startInstructions = () => {
        setGameState('INSTRUCTIONS');
        const text = `Welcome to ${examData.title}. There are ${questions.length} questions. ${examData.instructions}. Say "Start" to begin.`;
        setStatus('Reading Instructions...');

        speak(text, () => {
            listenForCommandViaWhisper(['start', 'repeat'], (cmd) => {
                if (cmd === 'start') {
                    startQuestion(0);
                } else {
                    startInstructions();
                }
            });
        });
    };

    const handleStartExam = () => {
        // Unlock Audio Context (important for mobile)
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContext();
        ctx.resume();

        startInstructions();
    };

    // --- Render ---
    return (
        <Layout title="Voice Exam">
            <div className="max-w-4xl mx-auto text-center space-y-8 min-h-screen flex flex-col justify-center">

                {/* State Indicator */}
                <div className={`text-8xl mb-6 transition-all duration-500 transform ${gameState === 'ANSWER_RECORDING' ? 'scale-125 text-red-500 animate-pulse' :
                    gameState === 'QUESTION_READING' ? 'text-blue-400' :
                        gameState === 'READY' ? 'text-green-400' : 'text-gray-500'
                    }`}>
                    {gameState === 'ANSWER_RECORDING' ? '🔴' :
                        gameState === 'READY' ? '🟢' : '🎙️'}
                </div>

                <h2 className="text-5xl font-bold text-yellow-400 mb-8">
                    {gameState === 'INIT' && 'Loading Exam...'}
                    {gameState === 'READY' && 'Exam Ready'}
                    {gameState === 'INSTRUCTIONS' && 'Instructions'}
                    {gameState === 'QUESTION_READING' && `Question ${currentQuestionIndex + 1}`}
                    {gameState === 'ANSWER_RECORDING' && 'Recording Answer...'}
                    {gameState === 'ANSWER_PROCESSING' && 'Processing...'}
                    {gameState === 'ANSWER_CONFIRMATION' && 'Confirm Answer'}
                    {gameState === 'SUBMITTING' && 'Submitting...'}
                    {gameState === 'COMPLETED' && 'Exam Finished'}
                </h2>

                <div className="bg-gray-800 p-10 rounded-2xl min-h-[300px] flex flex-col items-center justify-center shadow-2xl border border-gray-700">
                    <p className="text-3xl text-gray-300 leading-relaxed font-mono">
                        {status}
                    </p>
                    {transcribedAnswer && (
                        <div className="mt-8 p-6 bg-gray-700 rounded-xl w-full">
                            <h3 className="text-xl text-gray-400 mb-2">Transcribed Text:</h3>
                            <p className="text-2xl text-white italic">"{transcribedAnswer}"</p>
                        </div>
                    )}
                </div>

                {/* Manual Controls as Fallback/Accessibility */}
                <div className="flex justify-center space-x-6 mt-8">
                    {gameState === 'READY' && (
                        <button
                            onClick={handleStartExam}
                            className="bg-green-600 hover:bg-green-700 text-white font-bold py-6 px-12 rounded-full text-2xl shadow-lg transform hover:scale-105 transition-all"
                        >
                            START EXAM
                        </button>
                    )}

                    {gameState === 'INSTRUCTIONS' && (
                        <button
                            onClick={() => startQuestion(0)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg text-xl animate-bounce"
                        >
                            Start Now (Skip Voice)
                        </button>
                    )}

                    {gameState === 'ANSWER_CONFIRMATION' && (
                        <>
                            <button
                                onClick={() => submitFinalAnswer(transcribedAnswer)}
                                className="bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-8 rounded-lg text-xl"
                            >
                                Submit
                            </button>
                            <button
                                onClick={playBeepAndRecord}
                                className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-4 px-8 rounded-lg text-xl"
                            >
                                Repeat
                            </button>
                        </>
                    )}
                </div>

                <div className="text-gray-600 text-sm mt-12 font-mono">
                    System Status: {gameState} | Question: {currentQuestionIndex + 1}/{questions.length}
                </div>
            </div>
        </Layout>
    );
};

export default StudentExam;
