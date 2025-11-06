// src/components/ResultCard.jsx

import React from "react";

const ResultCard = ({ result }) => {
  return (
    <div className="mt-8 w-full max-w-xl mx-auto text-center">
      <div className="rounded-2xl p-6 bg-white/80 backdrop-blur shadow-soft border border-slate-100">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-bold mb-2">
          AI
        </div>
        <h3 className="text-lg font-semibold text-slate-800">Predicted Blood Group</h3>
        <p className="mt-2 text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">
          {result}
        </p>
      </div>
    </div>
  );
};

export default ResultCard;
