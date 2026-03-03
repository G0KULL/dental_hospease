import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Users,
  Calendar,
  Stethoscope,
  ClipboardList,
  Pill,
  ReceiptText,
  UserRound,
  Hospital,
  MessageSquare,
  ShieldCheck,
  Tag,
  Truck,
  Package,
  Briefcase,
  FlaskConical,
  Wrench,
  ArrowRight,
  Activity,
  BarChart3,
} from "lucide-react";

const features = [
  {
    name: "Company",
    icon: Building2,
    link: "/companies",
    color: "sky",
    desc: "Corporate management",
  },
  {
    name: "User",
    icon: Users,
    link: "/UserPage",
    color: "blue",
    desc: "Staff & roles",
  },
  {
    name: "Appointment",
    icon: Calendar,
    link: "/appointment",
    color: "teal",
    desc: "Patient scheduling",
  },
  {
    name: "Dental Exam",
    icon: Stethoscope,
    link: "/dental-worklist",
    color: "sky",
    desc: "Clinical examination",
  },
  {
    name: "Consultation",
    icon: ClipboardList,
    link: "/Consultation",
    color: "indigo",
    desc: "Doctor's desk",
  },
  {
    name: "Pharmacy",
    icon: Pill,
    link: "/pharmacy",
    color: "rose",
    desc: "Medication & billing",
  },
  {
    name: "Procedures",
    icon: ClipboardList,
    link: "/dental-procedures",
    color: "emerald",
    desc: "Treatment records",
  },
  {
    name: "Bills",
    icon: ReceiptText,
    link: "/bills",
    color: "amber",
    desc: "Financial management",
  },
  {
    name: "Patients",
    icon: UserRound,
    link: "/patients",
    color: "blue",
    desc: "Patient records",
  },
  {
    name: "Doctors",
    icon: Hospital,
    link: "/doctors",
    color: "teal",
    desc: "Staff management",
  },
  {
    name: "Counsellor",
    icon: MessageSquare,
    link: "/counsellor-desk",
    color: "purple",
    desc: "Patient guidance",
  },
  {
    name: "Insurance",
    icon: ShieldCheck,
    link: "/WaitingApprovel",
    color: "cyan",
    desc: "Claims processing",
  },
  {
    name: "Offers",
    icon: Tag,
    link: "/OfferPage",
    color: "pink",
    desc: "Campaign management",
  },
  {
    name: "Supplier",
    icon: Truck,
    link: "/SupplierTable",
    color: "slate",
    desc: "Vendor relations",
  },
  {
    name: "Inventory",
    icon: Package,
    link: "/InventoryMang",
    color: "gray",
    desc: "Stock tracking",
  },
  {
    name: "Kit Management",
    icon: Briefcase,
    link: "/KitPage",
    color: "sky",
    desc: "Surgical kits",
  },
  {
    name: "Medicines",
    icon: FlaskConical,
    link: "/MedicinePage",
    color: "red",
    desc: "Pharmaceutical stock",
  },
  {
    name: "Lab Stock",
    icon: Wrench,
    link: "/ProceduresPage",
    color: "stone",
    desc: "Equipment & tools",
  },
  {
    name: "Surgery",
    icon: Activity,
    link: "/surgery",
    color: "rose",
    desc: "Surgical management",
  },
  {
    name: "Analytics",
    icon: BarChart3,
    link: "/analytics",
    color: "indigo",
    desc: "Performance insights",
  },
];

const roleFeatures = {
  super_admin: [
    "Company",
    "User",
    "Appointment",
    "Consultation",
    "Dental Exam",
    "Patients",
    "Doctors",
    "Pharmacy",
    "Bills",
    "Procedures",
    "Insurance",
    "Counsellor",
    "Supplier",
    "Inventory",
    "Offers",
    "Kit Management",
    "Medicines",
    "Lab Stock",
    "Surgery",
    "Analytics",
  ],
  admin: [
    "Company",
    "User",
    "Appointment",
    "Consultation",
    "Dental Exam",
    "Patients",
    "Doctors",
    "Pharmacy",
    "Bills",
    "Procedures",
    "Insurance",
    "Counsellor",
    "Supplier",
    "Inventory",
    "Offers",
    "Kit Management",
    "Medicines",
    "Lab Stock",
    "Surgery",
    "Analytics",
  ],
  doctor: [
    "Appointment",
    "Consultation",
    "Dental Exam",
    "Patients",
    "Kit Management",
  ],
  optometrist: ["Dental Exam"],
  receptionist: ["Appointment", "Bills", "Patients"],
  pharmacist: ["Pharmacy", "Kit Management", "Medicines"],
  optician: ["Procedures", "Lab Stock"],
  counsellor: ["Counsellor"],
  accountant: ["Bills", "Insurance"],
};

export default function Hero() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "super_admin";

  const visibleFeatures = features.filter((f) =>
    roleFeatures[role]?.includes(f.name),
  );

  return (
    <div className="min-h-screen bg-[#f0f7ff]">
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Module Header */}
        <div className="mb-10 px-2 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <div className="w-2 h-8 bg-sky-600 rounded-full" />
            Clinical Management Suite
          </h1>
          <p className="text-slate-500 font-medium mt-1 ml-5">
            Select a module to manage healthcare operations
          </p>
        </div>

        {/* Action Modules Grid - Blueprint inspired */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-6">
          {visibleFeatures.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(feature.link)}
                className="group relative bg-[#eef6ff] p-6 rounded-[2rem] border border-blue-100 shadow-sm hover:shadow-2xl hover:shadow-sky-200/50 hover:-translate-y-1.5 hover:bg-white hover:border-sky-300 transition-all duration-300 cursor-pointer overflow-hidden"
              >
                <div
                  className={`w-12 h-12 rounded-2xl mb-5 flex items-center justify-center transition-all bg-white text-sky-600 group-hover:bg-sky-600 group-hover:text-white shadow-sm shadow-blue-100`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <div className="relative z-10 transition-transform group-hover:translate-x-1 duration-300">
                  <h3 className="text-base font-bold text-slate-800 mb-1.5 transition-colors group-hover:text-sky-700">
                    {feature.name}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">
                    {feature.desc}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 text-sky-600 font-bold text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
                  Access <ArrowRight className="w-4 h-4" />
                </div>

                {/* Subtle Grid Background Pattern for standard clinical look */}
                <div
                  className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.05] pointer-events-none transition-opacity"
                  style={{
                    backgroundImage:
                      "radial-gradient(#0ea5e9 1px, transparent 1px)",
                    backgroundSize: "16px 16px",
                  }}
                />

                <div
                  className={`absolute -right-4 -bottom-4 w-20 h-20 bg-sky-200/20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />
              </div>
            );
          })}
        </section>

        <footer className="mt-20 py-10 border-t border-blue-100 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.4em]">
            HospEase Professional Healthcare • Blueprint Edition
          </p>
        </footer>
      </main>
    </div>
  );
}
