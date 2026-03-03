
export const startRecording = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        const audioChunks = [];

        mediaRecorder.ondataavailable = (event) => {
            audioChunks.push(event.data);
        };

        mediaRecorder.start();
        return { mediaRecorder, audioChunks };
    } catch (error) {
        console.error("Error accessing microphone:", error);
        throw error;
    }
};

export const stopRecording = (mediaRecorder, audioChunks) => {
    return new Promise((resolve) => {
        mediaRecorder.onstop = () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            const audioFile = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
            resolve(audioFile);
        };
        mediaRecorder.stop();
    });
};

export const playAudio = (url) => {
    return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.onended = resolve;
        audio.onerror = reject;
        audio.play().catch(reject);
    });
};
