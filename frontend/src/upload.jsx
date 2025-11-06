import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadImage from "./components/UploadImage";
import ResultCard from "./components/ResultCard";

export default function Upload() {
  const [result, setResult] = useState(null);
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [isAllowed, setIsAllowed] = useState(false);
  const navigate = useNavigate();

  const loggedInEmail = typeof window !== 'undefined' ? localStorage.getItem("loggedInEmail") : null;

  useEffect(() => {
    if (!loggedInEmail) {
      alert("Please login first!");
      navigate("/login");
    } else {
      setIsAllowed(true);
    }
  }, [navigate, loggedInEmail]);

  const handleUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      const predicted = data.predicted_blood_group;
      setResult(predicted);

      // Append to history table
      setPredictionHistory((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          fileName: file?.name || `image_${prev.length + 1}`,
          result: predicted,
          time: new Date().toLocaleString(),
        },
      ]);

      // Auto scroll to results table
      const el = document.getElementById("results");
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 200);
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to get prediction. Please try again.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("loggedInEmail");
    navigate("/login");
  };

  if (!isAllowed) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 text-slate-800">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-indigo-600 flex items-center justify-center text-white font-bold">BG</div>
            <div>
              <h1 className="text-lg font-semibold text-indigo-700">Blood Group Detection</h1>
              <p className="text-xs text-slate-500 -mt-1">AI-powered image analyzer</p>
            </div>
          </div>

          <nav className="flex items-center gap-2">
            {loggedInEmail ? (
              <>
                <span className="hidden sm:block text-sm text-gray-600 mr-2">Hi, {loggedInEmail}</span>
                <button onClick={handleLogout} className="px-3 py-1.5 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600">Logout</button>
              </>
            ) : (
              <>
                <a href="/login" className="px-3 py-1.5 text-sm font-medium text-indigo-700 border border-indigo-600 rounded-md hover:bg-indigo-50">Login</a>
                <a href="/signup" className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Sign Up</a>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero / Project Details */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-indigo-700">Detect Blood Group from Images</h2>
            <p className="mt-3 text-gray-600 leading-relaxed">
              Upload a microscopic image of a blood sample and get the predicted blood group instantly.
              Our model supports classes: A+, A-, B+, B-, AB+, AB-, O+, O-.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-gray-700">
              <li>• Fast and accurate AI inference</li>
              <li>• Simple image upload workflow</li>
              <li>• Privacy-first: images are only used for prediction</li>
            </ul>
            <div className="mt-6 flex gap-3">
              <a href="#predict" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Try Prediction</a>
              <a href="#results" className="px-4 py-2 border border-indigo-600 text-indigo-700 rounded-md hover:bg-indigo-50">View Results</a>
            </div>
          </div>

          {/* Image gallery - replace one bad photo, keep medical/hospital theme */}
          <div className="grid grid-cols-3 gap-3">
            <img className="rounded-xl h-28 w-full object-cover shadow" alt="Hospital corridor" src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?q=80&w=800&auto=format&fit=crop" />
            <img className="rounded-xl h-28 w-full object-cover shadow" alt="Doctor with stethoscope" src="https://images.unsplash.com/photo-1584982751601-97dcc096659c?q=80&w=800&auto=format&fit=crop" />
            <img className="rounded-xl h-28 w-full object-cover shadow" alt="Lab equipment" src="https://images.unsplash.com/photo-1582719478254-84bcf3f60c8b?q=80&w=800&auto=format&fit=crop" />
            <img className="rounded-xl h-28 w-full object-cover shadow col-span-2" alt="Microscope" src="https://images.unsplash.com/photo-1581091014534-898d98d1b44e?q=80&w=1400&auto=format&fit=crop" />
            <img className="rounded-xl h-28 w-full object-cover shadow" alt="Medical lab" src="https://images.unsplash.com/photo-1582719478247-2f65a3b51b57?q=80&w=800&auto=format&fit=crop" />
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section id="predict" className="bg-white/70 border-t bg-card">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <h3 className="text-2xl font-bold text-center text-indigo-700 mb-2">Upload and Predict</h3>
          <p className="text-center text-sm text-slate-500 mb-6">Choose an image to get the predicted blood group</p>
          <div className="flex justify-center">
            <UploadImage onImageUpload={handleUpload} />
          </div>
          {result && (
            <div className="mt-6 flex justify-center">
              <ResultCard result={result} />
            </div>
          )}
        </div>
      </section>

      {/* Results Table Section */}
      <section id="results" className="bg-gradient-to-b from-white to-indigo-50 border-t">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xl font-semibold text-gray-800">Prediction Results</h4>
            <span className="text-sm text-gray-500">{predictionHistory.length} record(s)</span>
          </div>
          {predictionHistory.length === 0 ? (
            <p className="text-sm text-gray-500">No predictions yet. Upload an image to see results here.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border bg-white shadow">
              <table className="min-w-full text-sm divide-y divide-slate-200">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">#</th>
                    <th className="px-4 py-2 text-left font-medium">File</th>
                    <th className="px-4 py-2 text-left font-medium">Predicted Blood Group</th>
                    <th className="px-4 py-2 text-left font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {predictionHistory.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-2 text-slate-700">{row.id}</td>
                      <td className="px-4 py-2 text-slate-700">{row.fileName}</td>
                      <td className="px-4 py-2 font-medium text-slate-900">{row.result}</td>
                      <td className="px-4 py-2 text-slate-600">{row.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-gray-500 flex items-center justify-between">
          <span>© {new Date().getFullYear()} Blood Group Detection</span>
          <a className="hover:underline" href="#predict">Back to top</a>
        </div>
      </footer>
    </div>
  );
}
