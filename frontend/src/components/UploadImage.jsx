// src/components/UploadImage.jsx

import React, { useState } from "react";

const UploadImage = ({ onImageUpload }) => {
  const [file, setFile] = useState(null);

  const handleChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl bg-white/80 backdrop-blur rounded-2xl p-6 shadow-soft">
      <h2 className="text-xl font-semibold mb-4 text-slate-800">Upload Blood Image</h2>

      <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer bg-white hover:bg-slate-50 transition">
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <svg className="w-10 h-10 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 16.5V19.5A2.25 2.25 0 005.25 21.75H18.75A2.25 2.25 0 0021 19.5V16.5M16.5 9L12 4.5M12 4.5L7.5 9M12 4.5V16.5" />
          </svg>
          <p className="mt-2 text-sm text-slate-600"><span className="font-medium">Click to upload</span> or drag and drop</p>
          <p className="text-xs text-slate-400">PNG, JPG up to 10MB</p>
        </div>
        <input type="file" className="hidden" accept="image/*" onChange={handleChange} required />
      </label>

      {file && (
        <div className="mt-4 flex items-center gap-3">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-100">
            <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
          </div>
          <div className="text-sm text-slate-600 truncate">{file.name}</div>
        </div>
      )}

      <button type="submit" className="mt-5 w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold shadow hover:from-indigo-700 hover:to-cyan-600 transition-colors">
        Upload & Predict
      </button>
    </form>
  );
};

export default UploadImage;
