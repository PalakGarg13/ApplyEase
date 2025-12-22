import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';

const ResumeATSAnalyzer = () => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (file.type !== 'application/pdf' && !file.name.endsWith('.docx')) {
        setError('Please upload a PDF or DOCX file');
        return;
      }
      setUploadedFile(file);
      setError(null);
      analyzeResume(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const analyzeResume = async (file) => {
    setAnalyzing(true);
    setAnalysis(null);

    // Mock ATS analysis (works without backend)
    setTimeout(() => {
      const mockAnalysis = {
        score: 75,
        strengths: [
          'Clear contact information section',
          'Good use of action verbs in experience descriptions',
          'Proper chronological formatting',
          'Relevant skills section included'
        ],
        improvements: [
          "Add more quantifiable achievements (e.g., 'increased sales by 20%')",
          'Include role-specific keywords from the job description',
          'Consider adding a professional summary section',
          'Ensure consistent formatting throughout',
          'Avoid tables/graphics that ATS might not parse correctly',
          'Use standard section headers (Summary, Experience, Education, Skills)'
        ],
        keywordSuggestions: [
          'project management',
          'data analysis',
          'team leadership',
          'problem solving',
          'communication'
        ],
        formatIssues: [
          'Avoid using multiple columns',
          'Use standard fonts (Arial, Calibri, Times New Roman)',
          'Ensure proper spacing between sections',
          'Avoid headers/footers with important information'
        ],
        atsCompatibility: {
          contactInfo: true,
          workExperience: true,
          education: true,
          skills: true,
          summary: false,
          keywords: 'moderate',
          formatting: 'good'
        }
      };

      setAnalysis(mockAnalysis);
      setAnalyzing(false);
    }, 1200);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Upload Section */}
      <motion.section
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        className="bg-white rounded-2xl shadow-md p-6"
      >
        <h2 className="text-xl font-semibold text-slate-800 mb-4">ATS Resume Analyzer</h2>
        <p className="text-slate-600 mb-6">
          Upload your existing resume to get ATS optimization suggestions and improve your chances of passing automated screening.
        </p>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
        >
          <input {...getInputProps()} />
          <div className="space-y-4">
            <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop your resume here' : 'Upload your resume'}
              </p>
              <p className="text-sm text-gray-500">
                PDF or DOCX files only (Max 10MB)
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {uploadedFile && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm font-medium text-blue-900">{uploadedFile.name}</span>
                <span className="text-sm text-blue-700">({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
              </div>
              <button
                onClick={() => {
                  setUploadedFile(null);
                  setAnalysis(null);
                  setError(null);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </motion.section>

      {/* Analysis Results */}
      {analyzing && (
        <motion.section
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          className="bg-white rounded-2xl shadow-md p-6"
        >
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-600">Analyzing your resume...</span>
          </div>
        </motion.section>
      )}

      {analysis && (
        <motion.section
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          className="space-y-6"
        >
          {/* Overall Score */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-xl font-semibold text-slate-800 mb-4">ATS Compatibility Score</h3>
            <div className="flex items-center space-x-4">
              <div className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}>
                {analysis.score}%
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBgColor(analysis.score)} ${getScoreColor(analysis.score)}`}>
                {analysis.score >= 80 ? 'Excellent' : analysis.score >= 60 ? 'Good' : 'Needs Improvement'}
              </div>
            </div>
          </div>

          {/* Compatibility Checklist */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">ATS Compatibility Checklist</h3>
            <div className="space-y-3">
              {Object.entries(analysis.atsCompatibility).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <span className="text-gray-700 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    value === true || value === 'excellent' || value === 'good' 
                      ? 'bg-green-100 text-green-800' 
                      : value === 'moderate' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {typeof value === 'boolean' ? (value ? '✓ Present' : '✗ Missing') : value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">✅ What's Working Well</h3>
            <ul className="space-y-2">
              {analysis.strengths.map((strength, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-600 mr-2 mt-1">•</span>
                  <span className="text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Improvements */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">🔧 Recommended Improvements</h3>
            <ul className="space-y-2">
              {analysis.improvements.map((improvement, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-600 mr-2 mt-1">•</span>
                  <span className="text-gray-700">{improvement}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Format Issues */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">📄 Formatting Recommendations</h3>
            <ul className="space-y-2">
              {analysis.formatIssues.map((issue, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-orange-600 mr-2 mt-1">•</span>
                  <span className="text-gray-700">{issue}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Keyword Suggestions */}
          <div className="bg-white rounded-2xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">🔍 Suggested Keywords</h3>
            <div className="flex flex-wrap gap-2">
              {analysis.keywordSuggestions.map((keyword, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {keyword}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-3">
              Consider adding these keywords to your resume to improve ATS matching for relevant positions.
            </p>
          </div>
        </motion.section>
      )}
    </motion.div>
  );
};

export default ResumeATSAnalyzer;
