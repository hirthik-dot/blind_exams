import React, { useState } from 'react';
import axios from 'axios';

const CreateExam = () => {
    const [examId, setExamId] = useState('');
    const [title, setTitle] = useState('');
    const [instructions, setInstructions] = useState('');
    const [questions, setQuestions] = useState([{
        question_number: 1,
        question_text: '',
        reference_answer: '',
        key_concepts: ''
    }]);
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);

    const addQuestion = () => {
        setQuestions([...questions, {
            question_number: questions.length + 1,
            question_text: '',
            reference_answer: '',
            key_concepts: ''
        }]);
    };

    const updateQuestion = (index, field, value) => {
        const updated = [...questions];
        updated[index][field] = value;
        setQuestions(updated);
    };

    const removeQuestion = (index) => {
        const updated = questions.filter((_, i) => i !== index);
        // Renumber questions
        updated.forEach((q, i) => q.question_number = i + 1);
        setQuestions(updated);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus('Creating exam...');

        // Process questions to split key_concepts into array
        const processedQuestions = questions.map(q => ({
            ...q,
            key_concepts: q.key_concepts.split(',').map(k => k.trim()).filter(k => k)
        }));

        const examData = {
            exam_id: examId,
            title,
            instructions,
            questions: processedQuestions
        };

        try {
            const response = await axios.post('http://localhost:5000/api/admin/create_exam', examData);
            setStatus(`✅ ${response.data.message}`);

            // Reset form
            setExamId('');
            setTitle('');
            setInstructions('');
            setQuestions([{
                question_number: 1,
                question_text: '',
                reference_answer: '',
                key_concepts: ''
            }]);
        } catch (error) {
            setStatus(`❌ Error: ${error.response?.data?.error || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl">
            <h3 className="text-2xl font-bold text-white mb-6">Create New Exam</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-gray-300 mb-2 font-semibold">Exam ID</label>
                        <input
                            type="text"
                            value={examId}
                            onChange={(e) => setExamId(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                            placeholder="e.g., EXAM001"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-300 mb-2 font-semibold">Exam Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                            placeholder="e.g., Mathematics Final"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-gray-300 mb-2 font-semibold">Instructions</label>
                    <textarea
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                        rows="3"
                        placeholder="Enter exam instructions that will be read aloud to students..."
                        required
                    />
                </div>

                <div className="border-t border-gray-600 pt-6">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-xl font-bold text-yellow-400">Questions</h4>
                        <button
                            type="button"
                            onClick={addQuestion}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                        >
                            + Add Question
                        </button>
                    </div>

                    {questions.map((q, index) => (
                        <div key={index} className="bg-gray-700 p-6 rounded-lg mb-4">
                            <div className="flex justify-between items-center mb-4">
                                <h5 className="text-lg font-bold text-white">Question {q.question_number}</h5>
                                {questions.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeQuestion(index)}
                                        className="text-red-400 hover:text-red-300 font-semibold"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-300 mb-2">Question Text</label>
                                    <textarea
                                        value={q.question_text}
                                        onChange={(e) => updateQuestion(index, 'question_text', e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                                        rows="2"
                                        placeholder="Enter the question..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-300 mb-2">Reference Answer</label>
                                    <textarea
                                        value={q.reference_answer}
                                        onChange={(e) => updateQuestion(index, 'reference_answer', e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                                        rows="3"
                                        placeholder="Enter the ideal answer for AI evaluation..."
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-gray-300 mb-2">Key Concepts (comma-separated)</label>
                                    <input
                                        type="text"
                                        value={q.key_concepts}
                                        onChange={(e) => updateQuestion(index, 'key_concepts', e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg focus:ring-4 focus:ring-yellow-500 outline-none"
                                        placeholder="e.g., algorithm, complexity, optimization"
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {status && (
                    <div className={`p-4 rounded-lg ${status.includes('✅') ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'
                        }`}>
                        {status}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg text-xl transition-colors disabled:opacity-50"
                >
                    {loading ? 'Creating Exam...' : 'Create Exam'}
                </button>
            </form>
        </div>
    );
};

export default CreateExam;
