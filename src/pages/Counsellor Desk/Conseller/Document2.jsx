import React from "react";
import { useNavigate } from "react-router-dom";

const Document2 = () => {
  const navigate = useNavigate();

  // ✅ Handle Next button click
  const handleNext = () => {
    navigate("/Document3"); 
  };

  // ✅ Handle Print button click
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-8xl mx-auto p-6 space-y-10 font-sans text-gray-800 leading-relaxed">
      {/* Patient Card */}
      <div className="bg-[#CBDCEB] rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div className="space-y-2 text-base md:text-lg font-medium w-full md:w-2/3">
          <p>MR NO: </p>
          <p>Patient Name: </p>
          <p>DOB & Age: </p>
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

      {/* Consent Title */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-center mb-4">
          ലെൻസ് അകത്ത് വച്ചോ വയ്ക്കാതെയോ ചെയ്യുന്ന തിമിര ശസ്ത്രക്രിയയ്ക്ക് വേണ്ടിയുള്ള സമ്മതപത്രം
        </h1>

        {/* Paragraphs */}
        <div className="rounded-xl p-6 space-y-5 text-justify text-[16px] md:text-[18px] leading-loose">
          <p>
            <strong>A.</strong> രക്തസ്രാവം, പോസ്റ്റീരിയർ കാൾ തകരുക, ലെൻസിന്റെ ന്യൂക്ലിയസ് എടുക്കാൻ സാധിക്കാതെ വരിക,
            വിട്രിയസ് നഷ്ടപ്പെടുക, മുറിവുകളിൽ നിന്നും സ്രവം പുറത്തുവരുക, യുവി ഐറ്റിസ്, കോർണിയൽ ഡീ കോംപൻസേഷൻ,
            ഗ്ലോക്കോമ, സിസ്റ്റോയിഡ് മാക്കുലാർ എഡിമ അല്ലെങ്കിൽ നേത്രാന്തരപടലം വേർപെട്ടുപോവൽ തുടങ്ങിയവ സങ്കീർണതകളിൽ ഉൾപ്പെടുന്നു.
            ഇതിനു പുറമെ ലെൻസ് വച്ചു പിടിപ്പിക്കൽ, ടോക്സിക് ലെൻസ് സിൻഡ്രോം, ലെൻസിന്റെ സ്ഥാനചലനം സംഭവിക്കുക തുടങ്ങിയ
            സങ്കീർണതകൾക്കും കാരണമാവാറുണ്ട്.
          </p>

          <p>
            <strong>B.</strong> ഫാക്കോ എമൾസിഫിക്കേഷൻ സർജറി നിങ്ങൾക്ക് യോജിച്ചതാണോ സുരക്ഷിതമാണോ എന്നത്
            ശസ്ത്രക്രിയയ്ക്കു മുമ്പുള്ള പരിശോധനയിലൂടെ നിങ്ങളുടെ ഡോക്ടർ തീരുമാനിക്കുന്നു. രോഗിയുടെ സുരക്ഷയ്ക്കനുസരിച്ചുള്ള
            ഏറ്റവും മികച്ച രീതി തിരഞ്ഞെടുക്കാനുള്ള സ്വാതന്ത്ര്യം ശസ്ത്രക്രിയ ചെയ്യുന്ന ഡോക്ടർക്കുണ്ട്.
          </p>

          <h3 className="font-semibold text-lg">
            സാധാരണയായി ശസ്ത്രക്രിയയിൽ കണ്ടു വരുന്ന സങ്കീർണതകൾ
          </h3>
          <p>
            ലോക്കൽ അനസ്തേഷ്യ കൊടുത്ത് ചെയ്യുന്ന ശസ്ത്രക്രിയയിൽ ജീവനുള്ള അപകട സാധ്യത 0.50 ശതമാനത്തിൽ കുറവാണ്.
            ജനറൽ അനസ്തേഷ്യ കൊടുത്ത് ചെയ്യുന്ന ശസ്ത്രക്രിയകളിൽ പ്രമേഹം, രക്തസമ്മർദ്ദം, ഹൃദയസംബന്ധമായ അസുഖങ്ങൾ
            തുടങ്ങിയവയുള്ള രോഗികൾക്ക് അപകട സാധ്യത കൂടുതലാണ്.
            മരുന്നുകളുടെ വിപരിതഫലങ്ങൾ തലച്ചോറ് തകരാറിലാക്കുക അല്ലെങ്കിൽ ജീവനുള്ള അപകടങ്ങൾ തുടങ്ങിയവയും ഉണ്ടാകാം.
          </p>

          <h3 className="font-semibold text-lg">ശസ്ത്രക്രിയയ്ക്കുള്ള സമ്മതപത്രം</h3>
          <p>
            1. ഇൻട്രാ ഓക്കുലാർ ലെൻസ് പിടിപ്പിച്ചോ പിടിപ്പിക്കാതെയോ ചെയ്യുന്ന എന്റെ ശസ്ത്രക്രിയയ്ക്ക് കണ്ണാശുപത്രിയേയും
            അതിനുവേണ്ടി അവർ നിയോഗിക്കുന്നവരേയും ഞാൻ അധികാരപ്പെടുത്തുന്നു.
          </p>
          <p>
            2. ശസ്ത്രക്രിയയ്ക്കു സംഭവിക്കാവുന്ന മുൻകൂട്ടി കാണാൻ ആവാത്ത അവസ്ഥകളിൽ വേറെ ശസ്ത്രക്രിയയോ നടപടിക്രമങ്ങളോ
            ആവശ്യമായേക്കാമെന്ന് എനിക്ക് മനസ്സിലാക്കിയിട്ടുണ്ട്.
          </p>
          <p>
            3. ശസ്ത്രക്രിയയുടെ സ്വഭാവം, ആവശ്യകത, ചികിത്സാരീതികൾ എന്നിവ എനിക്ക് വിശദീകരിച്ച് തരികയും ഞാൻ മനസ്സിലാക്കുകയും
            ചെയ്തിട്ടുണ്ട്.
          </p>
          <p>
            4. ഓപ്പറേഷനിൽ ആവശ്യമായ അനസ്തേഷ്യയും സാമഗ്രികളും ഉപയോഗിക്കാൻ ഞാൻ സമ്മതിക്കുന്നു.
          </p>
          <p>
            5. ആവശ്യമായ മരുന്നുകളും ഇൻഫ്യൂഷനുകളും ഉപയോഗിക്കാമെന്നും ഞാൻ സമ്മതിക്കുന്നു.
          </p>
          <p>
            6. വൈദ്യശാസ്ത്രപരമായ വിദ്യാഭ്യാസത്തിനോ പരിശീലനത്തിനോ ഫോട്ടോ എടുക്കാനും കാണാനും ഞാൻ സമ്മതിക്കുന്നു.
          </p>
          <p>
            7. ശസ്ത്രക്രിയയിലൂടെ മാറ്റിയ കോശങ്ങളോ ശരീരഭാഗങ്ങളോ സ്ഥാപനം നശിപ്പിക്കുവാൻ ഞാൻ അനുവാദം കൊടുക്കുന്നു.
          </p>
        </div>
      </div>

      {/* Signature Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 text-[16px] md:text-[18px]">
        {/* Column 1 */}
        <div className="space-y-6">
          <label className="flex flex-col md:flex-row items-start md:items-center">
            <span className="whitespace-nowrap">
              രക്ഷിതാവിന്റെ / രോഗിയുടെ / <br />
              ബന്ധുവിന്റെ പേര് :
            </span>
            <input
              type="text"
              className="md:ml-2 mt-2 md:mt-0 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
            />
          </label>

          <label className="flex flex-col md:flex-row items-start md:items-center">
            <span className="whitespace-nowrap">ഡോക്ടറുടെ പേര് :</span>
            <input
              type="text"
              className="md:ml-2 mt-2 md:mt-0 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
            />
          </label>
        </div>

        {/* Column 2 */}
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => (
            <label
              key={i}
              className="flex flex-col md:flex-row items-start md:items-center"
            >
              <span className="whitespace-nowrap">ഒപ്പ് :</span>
              <input
                type="text"
                className="md:ml-2 mt-2 md:mt-0 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
              />
            </label>
          ))}
        </div>

        {/* Column 3 */}
        <div className="space-y-6">
          {[...Array(2)].map((_, i) => (
            <label
              key={i}
              className="flex flex-col md:flex-row items-start md:items-center"
            >
              <span className="whitespace-nowrap">തീയതി :</span>
              <input
                type="text"
                className="md:ml-2 mt-2 md:mt-0 flex-1 border-b border-gray-500 focus:outline-none bg-transparent"
              />
            </label>
          ))}
        </div>
      </div>

     {/* ✅ Buttons Section */}
<div className="flex justify-end gap-4 pt-6">
  <button
    type="button"
    onClick={handlePrint}
    className="bg-gray-200 hover:bg-gray-700 text-white font-semibold px-6 py-2 rounded-lg shadow-md transition-all print:hidden"
  >
    🖨️ Print
  </button>

  <button
    type="button"
    onClick={handleNext}
    className="bg-gray-200 hover:bg-gray-700 text-black hover:text-white font-semibold px-6 py-2 rounded-lg shadow-md transition-all"
  >
    Next →
  </button>
</div>

    </div>
  );
};

export default Document2;
