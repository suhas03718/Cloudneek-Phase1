import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { uploadResumes } from '../services/candidateService';

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-10 w-10 text-gray-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
);

export default function UploadPage() {
    const [files, setFiles] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState(null);

    const handleFileChange = (e) => {
        setFiles(e.target.files);
        setUploadResult(null); // Clear previous results when new files are selected
    };

    const handleUpload = async () => {
        if (!files || files.length === 0) {
            alert("Please select files to upload.");
            return;
        }
        setIsUploading(true);
        setUploadResult(null);
        try {
            const data = await uploadResumes(files);
            setUploadResult(data);
        } catch (error) {
            // Provide a user-friendly error message
            setUploadResult({ 
                message: "An error occurred during upload.", 
                results: [{
                    filename: "Upload Failed", 
                    status: "Error", 
                    details: "Could not connect to the server. Please check your connection and try again."
                }]
            });
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen p-8">
            <Link to="/" className="text-blue-600 hover:underline mb-8 block text-sm">&larr; Back to Home</Link>
            
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Bulk Resume Upload</h1>
                <p className="text-gray-600 mt-1">Upload multiple resumes (.pdf, .docx) for automatic processing.</p>
            </header>

            <div className="bg-white p-8 rounded-xl shadow-sm border">
                <div className="relative flex flex-col items-center border-2 border-dashed border-gray-300 rounded-lg p-12 text-center transition-colors hover:border-blue-500">
                    <UploadIcon />
                    <p className="mt-4 font-semibold text-gray-700">Drag & drop files here or click to select</p>
                    <p className="text-sm text-gray-500 mt-1">Supports: PDF, DOCX</p>
                    <input 
                        type="file" 
                        multiple 
                        onChange={handleFileChange} 
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" 
                        accept=".pdf,.docx" 
                    />
                </div>

                {files && files.length > 0 && (
                    <div className="mt-6 text-sm text-gray-600">
                        <strong>Selected files:</strong> {Array.from(files).map(f => f.name).join(', ')}
                    </div>
                )}

                <div className="mt-6 text-center">
                    <button 
                        onClick={handleUpload} 
                        disabled={isUploading || !files} 
                        className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
                    >
                        {isUploading ? "Uploading..." : `Upload ${files ? files.length : 0} File(s)`}
                    </button>
                </div>
            </div>

            {uploadResult && (
                <div className="mt-8">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800">{uploadResult.message}</h3>
                    <ul className="space-y-3">
                        {uploadResult.results.map((result, index) => (
                            <li key={index} className="bg-white p-4 rounded-lg shadow-sm border flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-gray-800">{result.filename}</p>
                                    <p className="text-sm text-gray-600">{result.details}</p>
                                </div>
                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                                    result.status === 'Success' ? 'bg-green-100 text-green-800' :
                                    result.status === 'Skipped' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-red-100 text-red-800'
                                }`}>
                                    {result.status}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}