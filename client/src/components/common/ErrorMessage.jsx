import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const ErrorMessage = ({ message = 'An error occurred', onRetry }) => {
  return (
    <div className="p-4 my-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start space-x-3">
      <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="mt-2 inline-flex items-center text-xs font-semibold text-rose-700 hover:text-rose-900 underline"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorMessage;
