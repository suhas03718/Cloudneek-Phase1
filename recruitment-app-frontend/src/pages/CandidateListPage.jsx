import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCandidates, searchCandidates } from '../services/candidateService';

// --- Reusable Helper Components ---

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-gray-400"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);

const SkeletonCard = () => (
  <div className="bg-white p-5 rounded-xl shadow-sm border animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
    <div className="mt-4 pt-3 border-t border-gray-100">
        <div className="h-3 bg-gray-200 rounded w-1/4 mb-3"></div>
        <div className="flex flex-wrap gap-2">
            <div className="h-5 bg-gray-200 rounded-full w-16"></div>
            <div className="h-5 bg-gray-200 rounded-full w-20"></div>
        </div>
    </div>
  </div>
);

const CandidateCard = ({ candidate }) => (
  <Link to={`/candidate/${candidate.id}`} className="block">
    <div className="bg-white p-5 rounded-xl shadow-sm border border-transparent hover:border-blue-500 hover:shadow-lg transition-all duration-300 h-full">
      <h3 className="text-lg font-bold text-gray-800 truncate">{candidate.name}</h3>
      <p className="text-sm text-blue-600 truncate mt-1">{candidate.email}</p>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Skills</h4>
        <div className="flex flex-wrap gap-2 mt-2">
          {candidate.skills && candidate.skills.length > 0 ? (
            candidate.skills.slice(0, 3).map(skill => (
              <span key={skill} className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
                {skill}
              </span>
            ))
          ) : (
            <p className="text-xs text-gray-400">No skills listed</p>
          )}
        </div>
      </div>
    </div>
  </Link>
);


// --- Main Page Component ---

export default function CandidateListPage() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = searchTerm 
          ? await searchCandidates(searchTerm) 
          : await getCandidates();
        setCandidates(data);
      } catch (err) {
        setError('Failed to fetch candidates. Please ensure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    // Debounce: Wait 300ms after the user stops typing to make the API call.
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  return (
    <div className="bg-gray-50 min-h-screen p-8">
      <Link to="/" className="text-blue-600 hover:underline mb-8 block text-sm">&larr; Back to Home</Link>
      
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Candidate Dashboard</h1>
        <p className="text-gray-600 mt-1">Search, view, and manage candidates.</p>
      </header>
      
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon />
        </div>
        <input
          type="text"
          placeholder="Search by name or skill..."
          className="w-full md:w-1/2 lg:w-1/3 p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
        ) : candidates.length > 0 ? (
          candidates.map(candidate => <CandidateCard key={candidate.id} candidate={candidate} />)
        ) : (
          <div className="col-span-full text-center py-20 bg-white rounded-lg shadow-sm border">
            <h3 className="text-xl font-semibold text-gray-700">No Candidates Found</h3>
            <p className="text-gray-500 mt-2">
              {searchTerm ? "Try adjusting your search term." : "Upload some resumes to get started."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}