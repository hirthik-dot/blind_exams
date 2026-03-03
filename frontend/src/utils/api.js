import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const loginAdmin = (credentials) =>
    axios.post(`${API_BASE}/admin/login`, credentials);

export const loginStudent = (formData) =>
    axios.post(`${API_BASE}/student/face_login`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

export const getExamQuestion = (examId, qNum) =>
    axios.get(`${API_BASE}/exam/get_question/${examId}/${qNum}`);

export const submitAnswer = (formData) =>
    axios.post(`${API_BASE}/exam/submit_answer`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });

export const getAvailableExams = () =>
    axios.get(`${API_BASE}/student/exams`);
