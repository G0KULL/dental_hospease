import React, { useRef, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const SurgerySchedule = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const printRef = useRef();
  
  const [patientData, setPatientData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState('');
  const [history, setHistory] = useState('');
  const [rightEyeFindings, setRightEyeFindings] = useState('');
  const [leftEyeFindings, setLeftEyeFindings] = useState('');
  const [medicalFindings, setMedicalFindings] = useState('');
  const [counsellingNotes, setCounsellingNotes] = useState('');
  
  const [aScanData, setAScanData] = useState({
    rightEye: {
      k1: '',
      k2: '',
      axialLength: '',
      aConstant: '',
      iolPower: '',
      barrettCalculation: ''
    },
    leftEye: {
      k1: '',
      k2: '',
      axialLength: '',
      aConstant: '',
      iolPower: '',
      barrettCalculation: ''
    }
  });

  const API_BASE = import.meta.env.VITE_API_BASE;
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPatientDetails = async () => {
      try {
        setLoading(true);
        
        // Get patient data from navigation state
        const passedPatient = location.state?.patient;
        
        if (passedPatient) {
          setPatientData(passedPatient);
          setLoading(false);
          return;
        }

        // If no patient passed, try to fetch from route params or redirect
        console.warn("No patient data found in navigation state");
        setLoading(false);
        
      } catch (err) {
        console.error("Error loading patient data:", err);
        setLoading(false);
      }
    };

    fetchPatientDetails();
  }, [location.state]);

  const handleAScanChange = (eye, field, value) => {
    setAScanData(prev => ({
      ...prev,
      [eye]: {
        ...prev[eye],
        [field]: value
      }
    }));
  };

  const handleNext = () => {
    // Prepare all data to pass to next page
    const scheduleData = {
      patient: patientData,
      complaints,
      history,
      rightEyeFindings,
      leftEyeFindings,
      medicalFindings,
      counsellingNotes,
      aScanData
    };

    navigate('/Document1', { state: scheduleData });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-blue-600 text-xl">Loading patient data...</div>
      </div>
    );
  }

  if (!patientData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="text-red-600 text-xl mb-4">No patient data found</div>
        <button
          onClick={() => navigate('/Counsellordesk')}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
        >
          Go Back to Counsellor Desk
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto p-6 space-y-8" ref={printRef}>
      {/* Page Title */}
      <div>
        <h2 className="text-3xl md:text-4xl">Surgery / Schedule Surgery</h2>
        <p className="text-xl md:text-2xl font-semibold mt-2">Patient Information</p>
      </div>

      {/* Patient Card - Now with Real Data */}
      <div className="bg-[#F7DACD] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 text-lg md:text-2xl w-full md:w-2/3 font-medium">
          <p><span className="font-bold">Name:</span> {patientData.name || 'N/A'}</p>
          <p><span className="font-bold">Age:</span> {patientData.age || 'N/A'} YEARS</p>
          <p><span className="font-bold">Gender:</span> {patientData.gender || 'N/A'}</p>
          <p><span className="font-bold">MR Number:</span> {patientData.uhid || patientData.id || 'N/A'}</p>
          <p><span className="font-bold">Visit Date:</span> {patientData.time || 'N/A'}</p>
          <p><span className="font-bold">Visit Type:</span> {patientData.patienttype || 'N/A'} | {patientData.type || 'GENERAL CONSULTATION'}</p>
          <p><span className="font-bold">Doctor:</span> {patientData.doctor || 'N/A'}</p>
          <p><span className="font-bold">Procedure:</span> {patientData.procedure || 'N/A'} ({patientData.eye || 'Both'})</p>
        </div>
      </div>

      {/* Show All Procedures if Multiple */}
      {patientData.allProcedures && patientData.allProcedures.length > 1 && (
        <div className="bg-blue-50 rounded-xl p-4">
          <h3 className="font-bold text-lg mb-2">All Procedures:</h3>
          <ul className="list-disc list-inside space-y-1">
            {patientData.allProcedures.map((proc, idx) => (
              <li key={idx}>
                {proc.name} - {proc.eye} {proc.remarks && `(${proc.remarks})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Refraction Notes */}
      <h2 className="text-2xl font-semibold">Refraction Notes</h2>
      <div className="space-y-6 bg-[#F7DACD] p-6 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="font-semibold mb-2">Complaints</label>
            <textarea
              className="border rounded-lg p-3 h-24 w-full resize-none"
              placeholder="Enter complaints"
              value={complaints}
              onChange={(e) => setComplaints(e.target.value)}
            />
          </div>

          <div className="flex flex-col">
            <label className="font-semibold mb-2">History</label>
            <textarea
              className="border rounded-lg p-3 h-24 w-full resize-none"
              placeholder="Enter patient history"
              value={history}
              onChange={(e) => setHistory(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="px-4 py-2 text-center">Right Eye</th>
                <th className="px-4 py-2 text-center">Left Eye</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-4 py-2">
                  <textarea
                    className="border rounded-lg p-3 h-36 w-full resize-none"
                    placeholder="Enter findings for right eye"
                    value={rightEyeFindings}
                    onChange={(e) => setRightEyeFindings(e.target.value)}
                  />
                </td>
                <td className="px-4 py-2">
                  <textarea
                    className="border rounded-lg p-3 h-36 w-full resize-none"
                    placeholder="Enter findings for left eye"
                    value={leftEyeFindings}
                    onChange={(e) => setLeftEyeFindings(e.target.value)}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Medical Findings */}
      <h2 className="text-3xl md:text-4xl font-bold bg-[#F7DACD] rounded-full px-6 py-2 inline-block shadow-sm">
        Medical Finding
      </h2>
      <div className="space-y-2 bg-[#F7DACD] p-6 rounded-xl">
        <textarea
          className="w-full h-48 border rounded-lg p-3 resize-none"
          placeholder="Enter medical findings"
          value={medicalFindings}
          onChange={(e) => setMedicalFindings(e.target.value)}
        />
      </div>

      {/* Counselling Notes */}
      <h2 className="text-3xl md:text-4xl font-bold bg-[#F7DACD] rounded-full px-6 py-2 inline-block shadow-sm">
        Counselling Notes
      </h2>
      <div className="space-y-2 bg-[#F7DACD] p-6 rounded-xl">
        <textarea
          className="w-full h-48 border rounded-lg p-3 resize-none"
          placeholder="Enter counselling notes"
          value={counsellingNotes}
          onChange={(e) => setCounsellingNotes(e.target.value)}
        />
      </div>

      {/* A Scan */}
      <h2 className="text-3xl md:text-4xl font-bold bg-[#F7DACD] rounded-full px-6 py-2 inline-block shadow-sm">
        A Scan
      </h2>
      <div className="overflow-x-auto bg-[#F7DACD] p-6 rounded-xl">
        <table className="min-w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2">Right Eye</th>
              <th className="px-4 py-2">Left Eye</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-4 py-2">
                K1: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.k1}
                  onChange={(e) => handleAScanChange('rightEye', 'k1', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                K1: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.k1}
                  onChange={(e) => handleAScanChange('leftEye', 'k1', e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2">
                K2: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.k2}
                  onChange={(e) => handleAScanChange('rightEye', 'k2', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                K2: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.k2}
                  onChange={(e) => handleAScanChange('leftEye', 'k2', e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2">
                Axial Length: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.axialLength}
                  onChange={(e) => handleAScanChange('rightEye', 'axialLength', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                Axial Length: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.axialLength}
                  onChange={(e) => handleAScanChange('leftEye', 'axialLength', e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2">
                A-Constant: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.aConstant}
                  onChange={(e) => handleAScanChange('rightEye', 'aConstant', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                A-Constant: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.aConstant}
                  onChange={(e) => handleAScanChange('leftEye', 'aConstant', e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2">
                IOL Power: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.iolPower}
                  onChange={(e) => handleAScanChange('rightEye', 'iolPower', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                IOL Power: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.iolPower}
                  onChange={(e) => handleAScanChange('leftEye', 'iolPower', e.target.value)}
                />
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2">
                Barrett Calculation: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.rightEye.barrettCalculation}
                  onChange={(e) => handleAScanChange('rightEye', 'barrettCalculation', e.target.value)}
                />
              </td>
              <td className="px-4 py-2">
                Barrett Calculation: <input 
                  type="text" 
                  className="p-2 rounded-lg w-full border" 
                  value={aScanData.leftEye.barrettCalculation}
                  onChange={(e) => handleAScanChange('leftEye', 'barrettCalculation', e.target.value)}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Buttons Section */}
      <div className="flex justify-between gap-4 mt-8 print:hidden">
        <button
          onClick={() => navigate('/Counsellordesk')}
          className="bg-gray-400 text-white px-6 py-3 rounded-lg hover:bg-gray-500 transition"
        >
          Back to Counsellor Desk
        </button>
        <button
          onClick={handleNext}
          className="bg-green-400 text-white px-6 py-3 rounded-lg hover:bg-green-500 transition"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default SurgerySchedule;