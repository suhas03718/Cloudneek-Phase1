import React from 'react';
import { Link } from 'react-router-dom';

const FeatureButton = ({ to, title }) => (
    <Link 
        to={to} 
        className="
            w-full 
            px-6 py-4 
            bg-blue-600 
            text-white 
            font-semibold 
            text-center 
            rounded-lg 
            shadow-md 
            hover:bg-blue-700 
            focus:outline-none 
            focus:ring-2 
            focus:ring-blue-500 
            focus:ring-opacity-50 
            transition-all 
            duration-300
        "
    >
        {title}
    </Link>
);

export default function HomePage() {
  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
            <h1 className="text-4xl font-bold text-gray-800">
                Recruitment App
            </h1>
            <hr className="my-8 border-gray-200" />
            <div className="flex flex-col space-y-4">
                <FeatureButton 
                    to="/upload"
                    title="Upload Resume"
                />
                <FeatureButton 
                    to="/candidates"
                    title="Candidate Management"
                />
            </div>
        </div>
    </div>
  );
}