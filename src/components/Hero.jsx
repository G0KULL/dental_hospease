import { Link } from "react-router-dom";
import Navbar3 from "../components/Navbar3";

const features = [
  { name: "Company", icon: "/icons/Company.png", link: "/CompanyPage" },
  { name: "User", icon: "/icons/user.png", link: "/UserPage" },
  { name: "Appointment", icon: "/icons/Appointment.png", link: "/appointment" },
  { name: "Optometry", icon: "/icons/Optometry.png", link: "/ConsultList" },
  {
    name: "Consultation",
    icon: "/icons/Consultation.png",
    link: "/Consultation",
  },
  { name: "Pharmacy", icon: "/icons/Pharmacy.png", link: "/pharmacy" },
  { name: "Opticals", icon: "/icons/Opticals.png", link: "/opticals" },
  { name: "Bills", icon: "/icons/Bills.png", link: "/bills" },
  { name: "Patients", icon: "/icons/Patients.png", link: "/patients" },
  { name: "Doctors", icon: "/icons/Doctors.png", link: "/doctors" },
  {
    name: "Counsellor",
    icon: "/icons/Counsellor-Desk.png",
    link: "/counsellor-desk",
  },
  { name: "Insurance", icon: "/icons/Insurance.png", link: "/ForMailing" },
  { name: "Offers", icon: "/icons/OfferIcon.png", link: "/OfferPage" },
  { name: "Supplier", icon: "/icons/Supplier.png", link: "/SupplierTable" },
  { name: "Inventory", icon: "/icons/Inventory.png", link: "/InventoryMang" },
  { name: "Kitpage", icon: "/icons/kit.jpg", link: "/KitPage" },
  { name: "Medicine", icon: "/icons/Medi.png", link: "/MedicinePage" },
  { name: "Optical Stock", icon: "/icons/Optical.png", link: "/OpticalPage" },
  { name: "Surgery", icon: "/icons/Surgery.png", link: "/surgery" },
  { name: "Analytics", icon: "/icons/Analytics.png", link: "/Analytics" },
  { name: "Profile", icon: "/icons/Profile.jpg", link: "/profile" },
];

const roleFeatures = {
  super_admin: [
    "Company",
    "User",
    "Appointment",
    "Consultation",
    "Optometry",
    "Patients",
    "Doctors",
    "Pharmacy",
    "Bills",
    "Opticals",
    "Insurance",
    "Counsellor",
    "Supplier",
    "Inventory",
    "Analytics",
    "Offers",
    "Profile",
    "Kitpage",
    "Medicine",
    "Optical Stock",
    "Surgery",
  ],
  admin: [
    "User",
    "Appointment",
    "Consultation",
    "Optometry",
    "Patients",
    "Doctors",
    "Pharmacy",
    "Bills",
    "Opticals",
    "Insurance",
    "Counsellor",
    "Supplier",
    "Inventory",
    "Analytics",
    "Offers",
    "Profile",
    "Kitpage",
    "Medicine",
    "Optical Stock",
    "Surgery",
  ],
  doctor: [
    "Appointment",
    "Consultation",
    "Optometry",
    "Patients",
    "Profile",
    "Kitpage",
  ],
  optometrist: ["Optometry", "Profile"],
  receptionist: ["Appointment", "Bills", "Patients", "Profile"],
  pharmacist: ["Pharmacy", "Profile", "Kitpage", "Medicine"],
  optician: ["Opticals", "Profile", "Optical"],
  counsellor: ["Counsellor", "Profile"],
  accountant: ["Bills", "Analytics", "Insurance", "Profile"],
};

// Your Hero component comes after this
export default function Hero() {
  const role = localStorage.getItem("role");
  const visibleFeatures = features.filter((f) =>
    roleFeatures[role]?.includes(f.name),
  );

  return (
    <div>
      <Navbar3 />
      <main className="responsive-container mt-6 sm:mt-10 md:mt-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
          {visibleFeatures.map((item, index) => (
            <Link to={item.link} key={index} className="group">
              <div className="flex flex-col items-center justify-center p-4 sm:p-6 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
                <div className="w-12 h-12 sm:w-16 sm:h-16 mb-3 sm:mb-4 bg-gray-50 rounded-xl p-2 group-hover:bg-blue-50 transition-colors duration-300">
                  <img
                    src={item.icon}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-sm sm:text-base md:text-lg font-medium font-poppins text-gray-700 text-center group-hover:text-blue-600 transition-colors">
                  {item.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
