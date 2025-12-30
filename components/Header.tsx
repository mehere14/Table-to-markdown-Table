
import React from 'react';
import { ArrowsRightLeftIcon } from '@heroicons/react/24/outline';

const Header: React.FC = () => {
  return (
    <nav className="bg-white border-b border-slate-200 py-4 px-6 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <ArrowsRightLeftIcon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Markdown Table Pro</h1>
        </div>
      </div>
    </nav>
  );
};

export default Header;
