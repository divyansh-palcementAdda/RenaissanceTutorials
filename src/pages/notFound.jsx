import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center p-6 bg-gray-50">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-emerald-600 border border-gray-200 mb-4">
        <AlertCircle className="h-8 w-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-gray-900">404</h1>
      <h2 className="mt-2 text-xl font-semibold text-gray-800">Page Not Found</h2>
      <p className="mt-2 max-w-sm text-sm text-gray-500">
        The requested admin route does not exist or has been relocated.
      </p>
      <button
        onClick={() => navigate('/students')}
        className="mt-6 flex items-center space-x-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Students</span>
      </button>
    </div>
  );
}
