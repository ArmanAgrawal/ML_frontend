import { useState } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [inputMode, setInputMode] = useState("upload"); // "upload" or "manual"
  const [file, setFile] = useState(null);
  const [missingFields, setMissingFields] = useState([]);
  const [data, setData] = useState({});
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [manualFormData, setManualFormData] = useState({
    age: "",
    gender: "",
    bmi: "",
    smoking_status: "",
    alcohol_consumption_per_week: "",
    physical_activity_minutes_per_week: "",
    diet_score: "",
    sleep_hours_per_day: "",
    waist_to_hip_ratio: "",
    systolic_bp: "",
    diastolic_bp: "",
    heart_rate: "",
    cholesterol_total: "",
    hdl_cholesterol: "",
    ldl_cholesterol: "",
    triglycerides: "",
    family_history_diabetes: "",
    hypertension_history: "",
    cardiovascular_history: ""
  });

  const uploadFile = async () => {
    if (!file) {
      setError("Please select a PDF file first");
      return;
    }

    setLoading(true);
    setError(null);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      const res = await API.post("/upload-pdf", formData);
      clearInterval(interval);
      setUploadProgress(100);

      if (res.data.status === "missing_fields") {
        setMissingFields(res.data.missing);
        setData(res.data.current_data);
        setPrediction(null);
      } else {
        setPrediction(res.data.prediction);
        setMissingFields([]);
      }
    } catch (err) {
      setError("Error processing PDF. Please try again.");
      console.error(err);
    } finally {
      setTimeout(() => {
        setLoading(false);
        setUploadProgress(0);
      }, 500);
    }
  };

  const handleManualChange = (field, value) => {
    setManualFormData({ ...manualFormData, [field]: value });
    setError(null);
  };

  const handleManualSubmit = async () => {
    // Validate required fields
    const required = [
      "age", "gender", "bmi", "smoking_status", "alcohol_consumption_per_week",
      "physical_activity_minutes_per_week", "diet_score", "sleep_hours_per_day"
    ];
    
    for (let field of required) {
      if (!manualFormData[field] && manualFormData[field] !== 0) {
        setError(`Please fill in ${field.replace(/_/g, ' ')}`);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const res = await API.post("/predict-from-json", manualFormData);
      setPrediction(res.data.prediction);
    } catch (err) {
      setError("Error making prediction. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMissingFieldChange = (e, field) => {
    setData({ ...data, [field]: e.target.value });
    setError(null);
  };

  const submitMissing = async () => {
    for (let field of missingFields) {
      if (!data[field] || data[field].toString().trim() === "") {
        setError(`Please fill in ${field}`);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const res = await API.post("/predict-from-json", data);
      setPrediction(res.data.prediction);
      setMissingFields([]);
    } catch (err) {
      setError("Error making prediction. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setFile(null);
    setMissingFields([]);
    setData({});
    setPrediction(null);
    setError(null);
    setUploadProgress(0);
    setManualFormData({
      age: "",
      gender: "",
      bmi: "",
      smoking_status: "",
      alcohol_consumption_per_week: "",
      physical_activity_minutes_per_week: "",
      diet_score: "",
      sleep_hours_per_day: "",
      waist_to_hip_ratio: "",
      systolic_bp: "",
      diastolic_bp: "",
      heart_rate: "",
      cholesterol_total: "",
      hdl_cholesterol: "",
      ldl_cholesterol: "",
      triglycerides: "",
      family_history_diabetes: "",
      hypertension_history: "",
      cardiovascular_history: ""
    });
  };

  return (
    <div className="app">
      <div className="background-gradient"></div>
      
      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="logo-container">
            <div className="logo-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 13c-2.33 0-4.31-1.46-5.11-3.5h10.22c-.8 2.04-2.78 3.5-5.11 3.5z" fill="currentColor"/>
              </svg>
            </div>
            <h1>Diabetes Risk Predictor</h1>
          </div>
          <p className="subtitle">AI-powered health risk assessment</p>
        </div>

        {/* Main Card */}
        <div className="card">
          {/* Mode Selection Toggle */}
          {prediction === null && missingFields.length === 0 && (
            <div className="mode-toggle">
              <button 
                className={`mode-btn ${inputMode === "upload" ? "active" : ""}`}
                onClick={() => setInputMode("upload")}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" fill="currentColor"/>
                </svg>
                Upload PDF Report
              </button>
              <button 
                className={`mode-btn ${inputMode === "manual" ? "active" : ""}`}
                onClick={() => setInputMode("manual")}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
                </svg>
                Enter Manually
              </button>
            </div>
          )}

          {/* File Upload Section */}
          {inputMode === "upload" && missingFields.length === 0 && prediction === null && (
            <div className="upload-section">
              <div className={`upload-area ${file ? "has-file" : ""}`}>
                <input
                  type="file"
                  id="file-upload"
                  accept="application/pdf"
                  onChange={(e) => {
                    setFile(e.target.files[0]);
                    setError(null);
                  }}
                  style={{ display: "none" }}
                />
                <label htmlFor="file-upload" className="upload-label">
                  <div className="upload-icon">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z" fill="currentColor"/>
                    </svg>
                  </div>
                  <div className="upload-text">
                    {file ? file.name : "Click or drag to upload PDF"}
                  </div>
                  {file && (
                    <div className="file-info">
                      <span className="file-size">
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setFile(null);
                        }}
                        className="remove-file"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </label>
              </div>

              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              <button
                onClick={uploadFile}
                disabled={!file || loading}
                className="btn-primary"
              >
                {loading ? <div className="spinner"></div> : "Analyze Medical Report"}
              </button>
            </div>
          )}

          {/* Manual Entry Form */}
          {inputMode === "manual" && prediction === null && missingFields.length === 0 && (
            <div className="manual-form-section">
              <div className="section-header">
                <h2>Enter Health Information</h2>
                <p>Please provide your health details for accurate prediction</p>
              </div>

              <div className="form-grid">
                {/* Age with Slider */}
                <div className="form-group full-width">
                  <label>Age: <strong>{manualFormData.age || 0} years</strong></label>
                  <input
                    type="range"
                    min="18"
                    max="100"
                    value={manualFormData.age || 0}
                    onChange={(e) => handleManualChange("age", parseInt(e.target.value))}
                    className="slider"
                  />
                  <div className="slider-labels">
                    <span>18</span>
                    <span>40</span>
                    <span>60</span>
                    <span>80</span>
                    <span>100</span>
                  </div>
                </div>

                {/* Gender Toggle */}
                <div className="form-group">
                  <label>Gender</label>
                  <div className="toggle-group">
                    <button
                      type="button"
                      className={`toggle-btn ${manualFormData.gender === "Male" ? "active" : ""}`}
                      onClick={() => handleManualChange("gender", "Male")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M9 9c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm11-4h-3.5l4-4H20z" fill="currentColor"/>
                      </svg>
                      Male
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${manualFormData.gender === "Female" ? "active" : ""}`}
                      onClick={() => handleManualChange("gender", "Female")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M12 6c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm1 8h-2v3H8v2h3v3h2v-3h3v-2h-3v-3z" fill="currentColor"/>
                      </svg>
                      Female
                    </button>
                  </div>
                </div>

                {/* BMI with Slider */}
                <div className="form-group">
                  <label>BMI: <strong>{manualFormData.bmi || 0}</strong></label>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    step="0.5"
                    value={manualFormData.bmi || 15}
                    onChange={(e) => handleManualChange("bmi", parseFloat(e.target.value))}
                    className="slider"
                  />
                  <div className="bmi-indicator">
                    {manualFormData.bmi < 18.5 && "Underweight"}
                    {manualFormData.bmi >= 18.5 && manualFormData.bmi < 25 && "Normal"}
                    {manualFormData.bmi >= 25 && manualFormData.bmi < 30 && "Overweight"}
                    {manualFormData.bmi >= 30 && "Obese"}
                  </div>
                </div>

                {/* Smoking Status Dropdown */}
                <div className="form-group">
                  <label>Smoking Status</label>
                  <select 
                    className="form-select"
                    value={manualFormData.smoking_status}
                    onChange={(e) => handleManualChange("smoking_status", e.target.value)}
                  >
                    <option value="">Select status</option>
                    <option value="Never">Never Smoked</option>
                    <option value="Former">Former Smoker</option>
                    <option value="Current">Current Smoker</option>
                  </select>
                </div>

                {/* Physical Activity Slider */}
                <div className="form-group">
                  <label>Physical Activity: <strong>{manualFormData.physical_activity_minutes_per_week || 0} min/week</strong></label>
                  <input
                    type="range"
                    min="0"
                    max="600"
                    step="30"
                    value={manualFormData.physical_activity_minutes_per_week || 0}
                    onChange={(e) => handleManualChange("physical_activity_minutes_per_week", parseInt(e.target.value))}
                    className="slider"
                  />
                </div>

                {/* Sleep Hours */}
                <div className="form-group">
                  <label>Sleep Hours: <strong>{manualFormData.sleep_hours_per_day || 0} hours/day</strong></label>
                  <input
                    type="range"
                    min="4"
                    max="12"
                    step="0.5"
                    value={manualFormData.sleep_hours_per_day || 4}
                    onChange={(e) => handleManualChange("sleep_hours_per_day", parseFloat(e.target.value))}
                    className="slider"
                  />
                </div>

                {/* Diet Score with Stars */}
                <div className="form-group">
                  <label>Diet Score: <strong>{manualFormData.diet_score || 0}/10</strong></label>
                  <div className="star-rating">
                    {[1,2,3,4,5,6,7,8,9,10].map(star => (
                      <button
                        key={star}
                        type="button"
                        className={`star ${manualFormData.diet_score >= star ? "active" : ""}`}
                        onClick={() => handleManualChange("diet_score", star)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Alcohol Consumption */}
                <div className="form-group">
                  <label>Alcohol (drinks/week)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.alcohol_consumption_per_week}
                    onChange={(e) => handleManualChange("alcohol_consumption_per_week", parseInt(e.target.value))}
                    placeholder="0"
                  />
                </div>

                {/* Blood Pressure */}
                <div className="form-group">
                  <label>Blood Pressure (Systolic)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.systolic_bp}
                    onChange={(e) => handleManualChange("systolic_bp", parseInt(e.target.value))}
                    placeholder="120"
                  />
                </div>

                <div className="form-group">
                  <label>Blood Pressure (Diastolic)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.diastolic_bp}
                    onChange={(e) => handleManualChange("diastolic_bp", parseInt(e.target.value))}
                    placeholder="80"
                  />
                </div>

                {/* Heart Rate */}
                <div className="form-group">
                  <label>Heart Rate (bpm)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.heart_rate}
                    onChange={(e) => handleManualChange("heart_rate", parseInt(e.target.value))}
                    placeholder="72"
                  />
                </div>

                {/* Cholesterol Levels */}
                <div className="form-group">
                  <label>Total Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.cholesterol_total}
                    onChange={(e) => handleManualChange("cholesterol_total", parseInt(e.target.value))}
                    placeholder="180"
                  />
                </div>

                <div className="form-group">
                  <label>HDL Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.hdl_cholesterol}
                    onChange={(e) => handleManualChange("hdl_cholesterol", parseInt(e.target.value))}
                    placeholder="50"
                  />
                </div>

                <div className="form-group">
                  <label>LDL Cholesterol (mg/dL)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.ldl_cholesterol}
                    onChange={(e) => handleManualChange("ldl_cholesterol", parseInt(e.target.value))}
                    placeholder="100"
                  />
                </div>

                <div className="form-group">
                  <label>Triglycerides (mg/dL)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={manualFormData.triglycerides}
                    onChange={(e) => handleManualChange("triglycerides", parseInt(e.target.value))}
                    placeholder="150"
                  />
                </div>

                {/* Medical History Toggles */}
                <div className="form-group full-width">
                  <label>Medical History</label>
                  <div className="checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={manualFormData.family_history_diabetes === "Yes"}
                        onChange={(e) => handleManualChange("family_history_diabetes", e.target.checked ? "Yes" : "No")}
                      />
                      Family History of Diabetes
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={manualFormData.hypertension_history === "Yes"}
                        onChange={(e) => handleManualChange("hypertension_history", e.target.checked ? "Yes" : "No")}
                      />
                      Hypertension History
                    </label>
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={manualFormData.cardiovascular_history === "Yes"}
                        onChange={(e) => handleManualChange("cardiovascular_history", e.target.checked ? "Yes" : "No")}
                      />
                      Cardiovascular Disease History
                    </label>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button onClick={resetApp} className="btn-secondary">
                  Reset
                </button>
                <button
                  onClick={handleManualSubmit}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <div className="spinner"></div> : "Predict Diabetes Risk"}
                </button>
              </div>
            </div>
          )}

          {/* Missing Fields Form (from PDF) */}
          {missingFields.length > 0 && (
            <div className="form-section">
              <div className="section-header">
                <h2>Complete Health Information</h2>
                <p>Please provide the following missing information</p>
              </div>

              <div className="form-grid">
                {missingFields.map((field) => (
                  <div key={field} className="form-group">
                    <label>
                      {field.split('_').map(word => 
                        word.charAt(0).toUpperCase() + word.slice(1)
                      ).join(' ')}
                    </label>
                    {field === "gender" ? (
                      <div className="toggle-group">
                        <button
                          type="button"
                          className={`toggle-btn ${data[field] === "Male" ? "active" : ""}`}
                          onClick={() => handleMissingFieldChange({ target: { value: "Male" } }, field)}
                        >
                          Male
                        </button>
                        <button
                          type="button"
                          className={`toggle-btn ${data[field] === "Female" ? "active" : ""}`}
                          onClick={() => handleMissingFieldChange({ target: { value: "Female" } }, field)}
                        >
                          Female
                        </button>
                      </div>
                    ) : field === "smoking_status" ? (
                      <select 
                        className="form-select"
                        onChange={(e) => handleMissingFieldChange(e, field)}
                        value={data[field] || ""}
                      >
                        <option value="">Select status</option>
                        <option value="Never">Never Smoked</option>
                        <option value="Former">Former Smoker</option>
                        <option value="Current">Current Smoker</option>
                      </select>
                    ) : (
                      <input
                        type={field.includes('bp') || field.includes('score') || field.includes('ratio') ? "number" : "text"}
                        placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                        onChange={(e) => handleMissingFieldChange(e, field)}
                        className="form-input"
                      />
                    )}
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button onClick={resetApp} className="btn-secondary">
                  Back
                </button>
                <button
                  onClick={submitMissing}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <div className="spinner"></div> : "Predict Diabetes Risk"}
                </button>
              </div>
            </div>
          )}

          {/* Results Section */}
          {prediction !== null && (
            <div className="results-section">
              <div className={`result-card ${prediction === 1 ? "high-risk" : "low-risk"}`}>
                <div className="result-icon">
                  {prediction === 1 ? (
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                    </svg>
                  ) : (
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
                    </svg>
                  )}
                </div>
                <h2>
                  {prediction === 1 ? "⚠️ High Risk of Diabetes" : "✅ Low Risk of Diabetes"}
                </h2>
                <p>
                  {prediction === 1
                    ? "Based on your health data, you show indicators associated with diabetes risk. We recommend consulting with a healthcare provider for a comprehensive evaluation."
                    : "Your health indicators suggest a lower risk of diabetes. Continue maintaining healthy lifestyle habits and regular check-ups."}
                </p>
                <div className="result-actions">
                  <button onClick={resetApp} className="btn-secondary">
                    New Assessment
                  </button>
                  <button className="btn-outline">
                    Download Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
              </svg>
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="footer">
          <p>© 2024 Diabetes Risk Predictor | For informational purposes only. Consult a healthcare provider for medical advice.</p>
        </div>
      </div>
    </div>
  );
}

export default App;