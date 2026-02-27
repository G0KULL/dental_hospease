import React from "react";
import { useNavigate } from "react-router-dom";

const Document3 = () => {
  const navigate = useNavigate();

  // ✅ Handle Next button click
  const handleNext = () => {
    navigate("/Document4");
  };

  // ✅ Handle Print button click
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-8xl m-10 mx-auto p-6 space-y-10 font-sans text-gray-800 leading-relaxed">
      {/* 🧾 Patient Info Card */}
      <div className="bg-[#CBDCEB] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 text-base md:text-lg font-medium w-full md:w-2/3">
          <p>MR NO: </p>
          <p>Patient Name: </p>
          <p>DOB & Age:</p>
          <p>Sex: </p>
        </div>

        <div className="flex-shrink-0">
          <img
            src="/icons/patient.jpg"
            alt="Patient"
            className="w-40 h-40 md:w-48 md:h-48 object-cover rounded-lg shadow-lg border border-gray-300"
          />
        </div>
      </div>

      {/* 📜 Consent Statement */}
      <div className="p-6 rounded-xl m-10 space-y-4 text-justify text-[16px] md:text-[18px] leading-loose">
        <div className="flex flex-wrap items-center gap-4">
          <span>ഞാൻ.</span>
          <input
            type="text"
            className="flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
          />
          <span>ലോക്കൽ അനസ്തേഷ്യക്കു</span>
          <input
            type="text"
            className="flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
          />
          <span>.നെ അധികാരപ്പെടുത്തുന്നു.</span>
        </div>

        <p>
          എന്റെ രോഗശാന്തിക്കായുള്ള ചികിത്സയുടെ ഭാഗമായി എനിക്ക് നൽകാൻ നിശ്ചയിച്ചിട്ടുള്ള
          ലോക്കൽ അനസ്തേഷ്യ (മരവിപ്പിക്കൽ) എന്നിൽ ഉപയോഗിക്കുന്നതു എനിക്കു പൂർണ്ണ സമ്മതമാണ്.
        </p>

        <p>
          ചികിത്സയ്ക്കിടയിൽ വന്നു ഭവിച്ചേക്കാവുന്ന വ്യതിയാനത്തിലോ, അടിയന്തിര ഘട്ടത്തിലോ,
          പ്രത്യേക സാഹചര്യത്തിലോ എനിക്ക് അനസ്തേഷ്യ നൽകുന്ന പ്രക്രിയയിൽ ആവശ്യമായ മാറ്റങ്ങൾ വരുത്തുന്നതിനും
          എനിക്ക് സമ്മതമാണ്.
        </p>

        <p>
          അനസ്തേഷ്യ നൽകുമ്പോൾ വന്നു ഭവിച്ചേക്കാവുന്ന താഴെ പറയുന്ന ഏതാനും വ്യതിയാനങ്ങളുടെ
          തീവ്രത എന്നെ പറഞ്ഞു ബോധ്യപ്പെടുത്തിയിട്ടുള്ളതാണ്. ഈ വ്യതിയാനങ്ങൾ വളരെ അപൂർവ്വമായി മാത്രം
          കണ്ടുവരാറുള്ളതാണെന്നും, അതു ശരീരത്തിനു മറ്റു ദോഷങ്ങൾ ഇല്ലാതെ ചികിത്സിച്ചു മാറ്റാവുന്നതുമാണെന്നും
          ഞാൻ മനസ്സിലാക്കുന്നു.
        </p>

        <ul
          className="list-disc list-outside mx-auto space-y-2 pl-10 whitespace-nowrap"
          style={{ maxWidth: "fit-content" }}
        >
          <li>മരുന്ന് ഉപയോഗിക്കുമ്പോൾ ഉണ്ടായേക്കാവുന്ന മറുഫലങ്ങൾ.</li>
          <li>ചികിത്സയുടെ ദൈർഘ്യം മൂലം രോഗിക്കുണ്ടായേക്കാവുന്ന അസ്വസ്ഥതകൾ.</li>
        </ul>

        <p>
          ചികിത്സയെ കുറിച്ചും, ചികിത്സാരീതിയെക്കുറിച്ചും, ചികിത്സയിൽ വന്നേക്കാവുന്ന പ്രശ്നങ്ങളെക്കുറിച്ചും
          ഉള്ള സംശയ നിവാരണവും ചോദിക്കുവാനുള്ള അവസരവും, അതിനുള്ള മറുപടിയും എനിക്കു തൃപ്തികരമായ രീതിയിൽ
          പറഞ്ഞു തന്നിട്ടുള്ളതുമാണ്. ചികിത്സയിൽ ഉടനീളം ഞാൻ സഹകരിക്കേ രീതി എനിക്കു മനസ്സിലാക്കി
          തന്നിട്ടുണ്ട്. എനിക്ക് നൽകിയ വിശദീകരണത്തിൽ ഞാൻ പൂർണ്ണ തൃപ്തനാണ്.
        </p>

        <p>
          ചികിത്സയുടെ നിർദ്ദേശങ്ങളും രൂപരേഖയും ഞാൻ വായിച്ചു മനസ്സിലാക്കുകയും, യാതൊരു സമ്മർദ്ദവും
          കൂടാതെ എന്റെ സ്വന്തം ഇഷ്ടപ്രകാരം ഒപ്പിട്ടിട്ടുള്ളതും ആകുന്നു. ചികിത്സയിലുടനീളവും അതിനു
          ശേഷവും എനിക്ക് ഉണ്ടായേക്കാവുന്ന പ്രശ്നങ്ങൾ ഡോക്ടറെ അറിയിക്കേണ്ടതായിട്ടുള്ളതും എനിക്കു അറിയാമെന്നും
          ഞാൻ സാക്ഷ്യപ്പെടുത്തുന്നു.
        </p>

        <p>
          മേൽ പറഞ്ഞ എല്ലാ വസ്തുതകളും പൂർണ്ണമായി മനസ്സിലാക്കിയതിനാൽ, മുകളിൽ പറഞ്ഞിരിക്കുന്ന
          നടപടിക്രമങ്ങൾ ഡോക്ടർ എന്നിൽ നടത്തുന്നതിന് ഞാൻ സമ്മതിക്കുന്നു.
        </p>

        <hr className="border-t-2 border-dashed border-gray-400 my-4" />
        <p>രോഗിയുടെ പേരും എം. ആർ. നമ്പറും - ____________________________</p>
      </div>

      {/* ✍️ Signature Section */}
      <div className="flex flex-col md:flex-row gap-8 m-6 md:m-10 pt-10 text-[16px] md:text-[18px]">
        {/* Column 1 - Wider */}
        <div className="md:w-2/3 space-y-8">
          {[
            "രക്ഷിതാവിന്റെ / രോഗിയുടെ / ബന്ധുവിന്റെ പേര് :",
            "രക്ഷിതാവ് / ബന്ധുവാണെങ്കിൽ രോഗിയുമായുള്ള ബന്ധം:",
            "ഡോക്ടറുടെ പേര് :",
            "സാക്ഷിയുടെ പേര് :",
          ].map((label, i) => (
            <label
              key={i}
              className="flex flex-col md:flex-row items-start md:items-center gap-2"
            >
              <span className="md:w-56">{label}</span>
              <input
                type="text"
                className="flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
              />
            </label>
          ))}
        </div>

        {/* Column 2 */}
        <div className="md:w-1/5 space-y-20 pt-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <label
              key={i}
              className="flex flex-col md:flex-row items-start md:items-center gap-2"
            >
              <span className="md:w-20">ഒപ്പ് :</span>
              <input
                type="text"
                className="flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
              />
            </label>
          ))}
        </div>

        {/* Column 3 */}
        <div className="md:w-1/4 space-y-20 pt-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <label
              key={i}
              className="flex flex-col md:flex-row items-start md:items-center gap-2"
            >
              <span className="md:w-24">തീയതി:</span>
              <input
                type="text"
                className="flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
              />
            </label>
          ))}
        </div>
      </div>

      {/* ✅ Buttons Section */}
      <div className="flex justify-between pt-6">
        {/* ✅ Print Button */}
        <button
          onClick={handlePrint}
          className="bg-gray-200 hover:bg-gray-700 text-black hover:text-white font-semibold px-6 py-2 rounded-lg shadow-md transition-all"
        >
          🖨️ Print
        </button>

        {/* ✅ Next Button */}
        <button
          onClick={handleNext}
          className="bg-gray-200 hover:bg-gray-700 text-black hover:text-white font-semibold px-6 py-2 rounded-lg shadow-md transition-all"
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default Document3;
