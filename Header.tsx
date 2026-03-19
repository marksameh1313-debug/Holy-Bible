
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white py-6 border-b border-gray-100 flex flex-col items-center justify-center relative shadow-sm">
      <div className="mb-2 text-red-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20M7 7h10" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold bible-title text-green-900 tracking-tight">قراءة الكتاب المقدس</h1>
      <div className="h-0.5 w-16 bg-red-600 mt-2 opacity-30"></div>
    </header>
  );
};

export default Header;
