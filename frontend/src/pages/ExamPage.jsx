import React from 'react';
import Layout from '../components/Layout';
import VoiceController from '../components/VoiceController';

const ExamPage = ({ studentId }) => {
    // Hardcoded exam ID for demo purposes
    // In a real app, this would be selected by the user or assigned
    const examId = "EXAM001";

    return (
        <Layout title="Voice Exam">
            <VoiceController examId={examId} studentId={studentId || "GUEST"} />
        </Layout>
    );
};

export default ExamPage;
