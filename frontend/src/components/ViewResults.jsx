import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ViewResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResults();
        const interval = setInterval(fetchResults, 3000); // Auto-refresh every 3s
        return () => clearInterval(interval);
    }, []);

    const fetchResults = async () => {
        try {
            // New endpoint for recent results
            const response = await axios.get('http://localhost:5000/api/admin/recent_results');
            setResults(response.data.results || []);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">
                    🔴 Live Results Feed
                </h3>
                <span className="text-sm text-gray-400 animate-pulse">
                    Auto-refreshing...
                </span>
            </div>

            {loading && results.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                    Loading live results...
                </div>
            )}

            <div className="space-y-4">
                {results.map((result, index) => (
                    <div key={index} className="bg-gray-700 p-6 rounded-lg border-l-4 border-yellow-500 shadow-lg">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h4 className="text-xl font-bold text-white flex items-center">
                                    <span className="bg-gray-600 px-2 py-1 rounded text-sm mr-3">
                                        {result.student_id}
                                    </span>
                                    <span className="text-blue-400">
                                        {result.exam_id} - Q{result.question_number}
                                    </span>
                                </h4>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-bold text-green-400">
                                    {result.evaluation?.final_score || 0}<span className="text-lg text-gray-400">/{result.evaluation?.max_marks || 10}</span>
                                </div>
                                <p className="text-gray-400 text-xs uppercase font-bold tracking-wide">Score</p>
                            </div>
                        </div>

                        {/* Metrics Bar */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                            <div className="bg-gray-800 p-2 rounded text-center">
                                <div className="text-xs text-gray-500 uppercase">Semantic</div>
                                <div className="text-white font-bold text-lg">
                                    {((result.evaluation?.semantic_similarity || 0) * 100).toFixed(0)}%
                                </div>
                            </div>
                            <div className="bg-gray-800 p-2 rounded text-center">
                                <div className="text-xs text-gray-500 uppercase">Concepts</div>
                                <div className="text-white font-bold text-lg">
                                    {((result.evaluation?.concept_coverage || 0) * 100).toFixed(0)}%
                                </div>
                            </div>
                            <div className="bg-gray-800 p-2 rounded text-center">
                                <div className="text-xs text-gray-500 uppercase">Valid</div>
                                <div className="text-white font-bold text-lg">
                                    {((result.evaluation?.completeness || 0) * 100).toFixed(0)}%
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-800 p-4 rounded-lg">
                            <p className="text-gray-500 text-xs mb-1 uppercase font-bold">Student Answer</p>
                            <p className="text-white italic text-lg leading-relaxed">
                                "{result.answer_text}"
                            </p>
                        </div>

                        <div className="mt-3 text-right">
                            <p className="text-gray-600 text-xs">
                                Submitted: {result.submitted_at ? new Date(result.submitted_at).toLocaleTimeString() : 'Just now'}
                            </p>
                        </div>
                    </div>
                ))}

                {!loading && results.length === 0 && (
                    <div className="text-center text-gray-500 py-12 bg-gray-800 rounded-lg border-2 border-dashed border-gray-700">
                        No submissions yet. Start the exam!
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewResults;
