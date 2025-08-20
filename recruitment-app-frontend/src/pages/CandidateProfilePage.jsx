import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCandidateById, updateCandidate } from '../services/candidateService';

export default function CandidateProfilePage() {
  const { candidateId } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    const fetchCandidate = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCandidateById(candidateId);
        setCandidate(data);
        setFormData(data); // Initialize form data with fetched candidate data
      } catch (err) {
        setError('Failed to load candidate profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchCandidate();
  }, [candidateId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      const updated = await updateCandidate(candidateId, formData);
      setCandidate(updated); // Update the view with the newly saved data
      setIsEditing(false); // Exit edit mode
    } catch (err) {
      setError("Failed to save changes. Please try again.");
    }
  };

  if (loading) {
    return (
        <div className="bg-gray-50 min-h-screen p-8">
            <div className="h-5 bg-gray-200 rounded w-48 mb-8 animate-pulse"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4 animate-pulse"></div>
            <div className="h-5 bg-gray-200 rounded w-1/3 mb-8 animate-pulse"></div>
            <div className="bg-white p-6 rounded-xl shadow-sm border animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/4 mb-6"></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="space-y-4">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    </div>
                </div>
            </div>
        </div>
    );
  }
  
  if (error) return <div className="bg-red-100 text-red-700 p-4 rounded-lg m-8">{error}</div>;
  if (!candidate) return <div className="text-center p-10">Candidate not found.</div>;

  // Reusable components for view and edit modes
  const DetailItem = ({ label, value }) => (
    <div>
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-1 text-md text-gray-900">{value || 'N/A'}</dd>
    </div>
  );

  const EditItem = ({ label, name, value, onChange }) => (
     <div>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <input type="text" name={name} value={value || ''} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500" />
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <Link to="/candidates" className="text-blue-600 hover:underline mb-8 block text-sm">&larr; Back to Candidate List</Link>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">{candidate.name}</h1>
            <p className="text-gray-600 mt-1">Detailed candidate profile and information.</p>
        </div>
        {isEditing ? (
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={handleSave} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm">Save Changes</button>
            <button onClick={() => { setIsEditing(false); setFormData(candidate); }} className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setIsEditing(true)} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm flex-shrink-0">Edit Profile</button>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-800 border-b pb-4 mb-6">Personal Information</h2>
        {isEditing ? (
            <div className="space-y-6">
                <EditItem label="Full Name" name="name" value={formData.name} onChange={handleInputChange} />
                <EditItem label="Email Address" name="email" value={formData.email} onChange={handleInputChange} />
                <EditItem label="Phone Number" name="phone" value={formData.phone} onChange={handleInputChange} />
                <EditItem label="LinkedIn URL" name="linkedin" value={formData.linkedin} onChange={handleInputChange} />
                <div>
                  <label className="block text-sm font-medium text-gray-700">Summary</label>
                  <textarea name="summary" value={formData.summary || ''} onChange={handleInputChange} rows="4" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>
            </div>
        ) : (
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                <DetailItem label="Full Name" value={candidate.name} />
                <DetailItem label="Email Address" value={candidate.email} />
                <DetailItem label="Phone Number" value={candidate.phone} />
                <DetailItem label="LinkedIn" value={candidate.linkedin} />
                <div className="md:col-span-2">
                    <DetailItem label="Professional Summary" value={candidate.summary} />
                </div>
            </dl>
        )}
      </div>
    </div>
  );
}