import React from "react";
import { useNavigate } from "react-router-dom";

const Document1 = () => {
  const navigate = useNavigate();

  // ✅ Handle Next button click
  const handleNext = () => {
    navigate("/Document2");
  };

  // ✅ Handle Print button click
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="relative max-w-7xl mx-auto p-6 space-y-8 font-sans min-h-screen">
      {/* Title */}
      <h1 className="text-2xl md:text-3xl font-bold text-center mb-6 leading-relaxed">
        തിമിരശസ്ത്രക്രിയക്ക് വിധേയമാകുന്ന രോഗിയുടെ സമ്മതപത്രം
      </h1>

      {/* Paragraph Section */}
      <div className="bg-gray-200 p-6 rounded-lg text-justify space-y-8 leading-loose text-[18px]">
        <p>
          എന്റെ ഇടത്/വലത് രണ്ട് കണ്ണിന്റെയും അസുഖത്തെ പറ്റിയും അതിനു ശസ്ത്രക്രിയ
          ചെയ്യേണ്ടതിന്റെ ആവശ്യകതയെ പറ്റിയും കൂടാതെ ശസ്ത്രക്രിയയുടെ ഗുണങ്ങളെ
          പറ്റിയും ദോഷങ്ങളെ പറ്റിയും, ഈ അസുഖത്തിന് ഇന്ന് നിലവിലുള്ള
          വിവിധതരത്തിലുള്ള ചികിത്സാരീതികളെ പറ്റിയും ഈ ആശുപത്രിയിലെ ഡോക്ടറും
          ജീവനക്കാരും എനിക്ക് പൂർണമായി പറഞ്ഞു മനസിലാക്കി തന്നിട്ടുണ്ട്. ശസ്ത്ര
          ക്രിയക്കുശേഷം കണ്ണിന്റെ ഞരമ്പിൽ എന്തെങ്കിലും ബുദ്ധിമുട്ട് വരുകയാണെങ്കിൽ
          അതിന്റെതായ ചികിത്സ ചെയ്യേണ്ടി വരെന്നും, ശസ്ത്രക്രിയ സമയത്ത് ലെൻസ്
          വയ്ക്കുന്നതിൽ എന്തെങ്കിലും ബുദ്ധിമുട്ട് വന്നാൽ മറ്റൊരു ദിവസമായിരിക്കും
          ലെൻസ് വയ്ക്കേണ്ടിവരുകയെന്നും, തിമിര ശസ്ത്രക്രിയക്ക് ശേഷം തുന്നൽ ഇടാൻ
          സാധ്യതയുണ്ടെന്നും ശസ്ത്രക്രിയ സമയത്ത് കണ്ണിന്റെ പ്രഷർ കൂടുകയാണെങ്കിൽ
          കാഴ്ച നഷ്ടപ്പെടാൻ സാധ്യതയുണ്ടെന്നും, കൂടാതെ ശസ്ത്രക്രിയക്ക് അനുസൃതമായി
          ലോക്കൽ, ടോപിക്കൽ, ജനറൽ, അനസ്തേഷ്യ എന്നിവ തരുന്നതിനുള്ള ഗുണങ്ങളും
          ദോഷങ്ങളും എല്ലാം എനിക്ക് പൂർണമായി പറഞ്ഞു മനസിലാക്കി തന്നിട്ടുണ്ട്.
        </p>

        <p>
          രോഗിയുടെയോ രോഗത്തിന്റെയോ സാഹചര്യങ്ങൾക്ക് അനുസരിച്ച് വേണ്ടി വന്നാൽ മുൻപ്
          നിശ്ചയിച്ചിട്ടുള്ള ചികിത്സ രീതികളിൽ നിന്നും വ്യതിചലിക്കേണ്ടി വരുമെന്നും
          എന്നെ പറഞ്ഞു മനസിലാക്കി തന്നിട്ടുണ്ട്. മുൻപ് പറഞ്ഞ വ്യവസ്ഥകൾ അനുസരിച്ച്
          എന്റെ വലത്/ഇടത് കണ്ണുകൾ ഒപ്പറേഷൻ ചെയ്യുന്നതിന് എനിക്ക് പരിപൂർണ
          സമ്മതമാണെന്ന് അറിയിക്കുന്നു.
        </p>

        {/* Signature Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 leading-relaxed text-[18px]">
          {/* Witness Section */}
          <div className="space-y-4">
            <div className="flex flex-col space-y-4">
              <label className="flex items-center">
                സാക്ഷി :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
              <label className="flex items-center">
                പേര് :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
              <label className="flex items-center">
                രോഗിയുമായുള്ള ബന്ധം :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
              <label className="flex items-center">
                തീയതി :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
            </div>
          </div>

          {/* Patient Section */}
          <div className="space-y-4">
            <div className="flex flex-col space-y-4">
              <label className="flex items-center">
                രോഗി :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
              <label className="flex items-center">
                പേര് :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
              <label className="flex items-center">
                ഒപ്പ് :
                <input
                  type="text"
                  className="ml-2 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons Section */}
      <div className="flex justify-between pt-6">
        {/* ✅ Print Button */}
        <button
          onClick={handlePrint}
          className="bg-gray-200 hover:bg-gray-700 font-semibold px-6 py-2 rounded-lg shadow-md transition-all"
        >
          🖨️ Print
        </button>

        {/* ✅ Next Button */}
        <button
          onClick={handleNext}
          className="bg-gray-200 hover:bg-gray-700 font-semibold px-6 py-2 rounded-lg shadow-md transition-all"
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default Document1;
