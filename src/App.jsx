import React from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";

// Pages
import Home from "./pages/Home";

//-----Appointment------
import RegistrationForm from "./pages/Appointment/RegistrationForm";
import Appointment from "./pages/Appointment/appointment";

// -----Patient-----
import PatientsPage from "./pages/Patients/patients";
import AddPatient from "./pages/Patients/AddPatient";

// ----Doctor------
import DoctorsPage from "./pages/Doctor/doctor";
import AddDoctor from "./pages/Doctor/AddDoctor";

//----Pharmacy-----
import PharmacyPage from "./pages/Pharmacy/pharmacy";
import ViewPrescription from "./pages/Pharmacy/ViewPrescription";
import ViewUnpaid from "./pages/Pharmacy/viewunpaid";
import AddMedicines from "./pages/Pharmacy/AddMedicines";
import ViewMedicines from "./pages/Pharmacy/ViewMedicines";
import PharmacyBill from "./pages/Pharmacy/pharmacyBill";

//-----Bill------
import BillsPage from "./pages/Bill/bills";

//----counsellor desk-----
import CounsellorDeskPage from "./pages/Counsellor Desk/counsellor-desk";
import Document1 from "./pages/Counsellor Desk/Conseller/Document1";
import Document2 from "./pages/Counsellor Desk/Conseller/Document2";
import Document3 from "./pages/Counsellor Desk/Conseller/Document3";
import Document4 from "./pages/Counsellor Desk/Conseller/Document4";
import Document5 from "./pages/Counsellor Desk/Conseller/Document5";
import Document6 from "./pages/Counsellor Desk/Conseller/Document6";
import Document7 from "./pages/Counsellor Desk/Conseller/Document7";
import SurgerySchedule from "./pages/Counsellor Desk/Conseller/SurgerySchedule";

import WaitingApprovel from "./pages/Insurance/WaitingApprovel";
import InsuranceProvider from "./pages/Insurance/InsuranceProvider";
import ForMailing from "./pages/Insurance/ForMailing";

//-----supplier-----
import SupplierTable from "./pages/Supplier/SupplierTable";
import AddSupplier from "./pages/Supplier/AddSupplier";

//---inventory---
import InventoryMang from "./pages/Inventory/InventoryManag";
import InventoryItems from "./pages/Inventory/InventoryItems";

//-----offer------
import OfferPage from "./pages/Offers/OfferPage";
import AddOffer from "./pages/Offers/AddOffer";

import SigninPage from "./pages/Signin";

//---Optometry----
import Optometry from "./pages/Optometry/optometry";
import Dialated from "./pages/Optometry/Dialated";
import Keratometry from "./pages/Optometry/Keratometry";
import Pachymetry from "./pages/Optometry/Pachymetry";
import Eye from "./pages/Optometry/Eye";
import CaseHistory from "./pages/Consultation/CaseHistory";

import ConsultationBill from "./components/ConsultationBill";

//-----company----
import Company from "./pages/Company/CompanyPage";
import AddCompany from "./pages/Company/AddCompany";

//-----user-----
import User from "./pages/User/UserPage";
import AddUser from "./pages/User/AddUser";

import ProfileContainer from "./pages/ProfilePage/ProfileContainer";
import ChangePassword from "./pages/ChangePd";

// -----Consultation ------
import CardsData from "./pages/Consultation/Consultation";
import Reading from "./pages/Consultation/Reading";
import ExaminationDoc from "./pages/Consultation/ExaminationDoc";
import Diagnosis from "./pages/Consultation/Diagnosis";
import Procedure from "./pages/Consultation/Procedure";
import OtCounselling from "./pages/Consultation/OtCounselling";
import PrescribeMedi from "./pages/Consultation/PrescribeMedi";
import Draw from "./pages/Consultation/Draw";

import ConsultList from "./pages/OptoConsultation/ConsultList";

//----Kit-----
import KitPage from "./pages/Kit/KitPage";
import AddKit from "./pages/Kit/AddKit";

//------Medicine------
import AddMedicinePage from "./pages/Medicine/AddMedicinePage";
import MedicinePage from "./pages/Medicine/MedicinePage";

//------opticals
import AddOpticals from "./pages/Opticals/AddOpticals";
import OpticalPage from "./pages/Opticals/OpticalPage";

import OpticalsPage from "./pages/opticalpage/opticals";

//---Analytics---
import Analytics from "./pages/Analytics/analytics";

//----Surgery-----
import Surgery from "./pages/Surgery/SurgeryPage";
import AddSurgeryPage from "./pages/Surgery/AddSurgeryPage";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
};

function App() {
  const location = useLocation();

  /* Navbar hide ONLY for exact pages */
  const hideNavbarRoutes = [
    "/KitPage",
    "/doctors",
    "/MedicinePage",
    "/SupplierTable",
    "/CompanyPage",
    "/UserPage",
    // "/patients",
    "/InventoryMang",
    "/",
    "/OpticalPage",
    "/surgery",
    "/OfferPage",
    "/home",
    "/Reading",
    "/reading",
    "/CaseHistory",
    "/Draw",
    "/ExaminationDoc",
    "/examinationDoc",
  ];

  const hideNavbar = hideNavbarRoutes.some((route) => {
    const normalizedPath = location.pathname.replace(/\/$/, "").toLowerCase();
    const normalizedRoute = route.replace(/\/$/, "").toLowerCase();
    return normalizedPath === (normalizedRoute || "");
  });
  return (
    <div>
      {/* Navbar condition */}
      {!hideNavbar && <Navbar />}

      {/* Routes */}
      <Routes>
        <Route path="/" element={<SigninPage />} />

        {/* Protected routes: wrap with ProtectedRoute so direct URL access requires auth */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/optometry/:id"
          element={
            <ProtectedRoute>
              <Optometry />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reading"
          element={
            <ProtectedRoute>
              <Reading />
            </ProtectedRoute>
          }
        />
        <Route
          path="/examinationDoc"
          element={
            <ProtectedRoute>
              <ExaminationDoc />
            </ProtectedRoute>
          }
        />
        <Route
          path="/diagnosis"
          element={
            <ProtectedRoute>
              <Diagnosis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/procedure"
          element={
            <ProtectedRoute>
              <Procedure />
            </ProtectedRoute>
          }
        />
        <Route
          path="/otCounselling"
          element={
            <ProtectedRoute>
              <OtCounselling />
            </ProtectedRoute>
          }
        />
        <Route
          path="/prescribeMedi"
          element={
            <ProtectedRoute>
              <PrescribeMedi />
            </ProtectedRoute>
          }
        />
        <Route
          path="/CaseHistory"
          element={
            <ProtectedRoute>
              <CaseHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Draw"
          element={
            <ProtectedRoute>
              <Draw />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ConsultList"
          element={
            <ProtectedRoute>
              <ConsultList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointment"
          element={
            <ProtectedRoute>
              <Appointment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/RegistrationForm"
          element={
            <ProtectedRoute>
              <RegistrationForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <PatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-patient"
          element={
            <ProtectedRoute>
              <AddPatient />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <ProtectedRoute>
              <DoctorsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy"
          element={
            <ProtectedRoute>
              <PharmacyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/view-prescription/:id"
          element={
            <ProtectedRoute>
              <ViewPrescription />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/view-unpaid"
          element={
            <ProtectedRoute>
              <ViewUnpaid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/add-medicines"
          element={
            <ProtectedRoute>
              <AddMedicines />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacy/view-medicines"
          element={
            <ProtectedRoute>
              <ViewMedicines />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pharmacyBill"
          element={
            <ProtectedRoute>
              <PharmacyBill />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/add"
          element={
            <ProtectedRoute>
              <AddDoctor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors/:mode/:id?"
          element={
            <ProtectedRoute>
              <AddDoctor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bills"
          element={
            <ProtectedRoute>
              <BillsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/opticals"
          element={
            <ProtectedRoute>
              <OpticalsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/counsellor-desk"
          element={
            <ProtectedRoute>
              <CounsellorDeskPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document1"
          element={
            <ProtectedRoute>
              <Document1 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document2"
          element={
            <ProtectedRoute>
              <Document2 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document3"
          element={
            <ProtectedRoute>
              <Document3 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document4"
          element={
            <ProtectedRoute>
              <Document4 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document5"
          element={
            <ProtectedRoute>
              <Document5 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document6"
          element={
            <ProtectedRoute>
              <Document6 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Document7"
          element={
            <ProtectedRoute>
              <Document7 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/SurgerySchedule"
          element={
            <ProtectedRoute>
              <SurgerySchedule />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Consultation"
          element={
            <ProtectedRoute>
              <CardsData />
            </ProtectedRoute>
          }
        />
        <Route
          path="/WaitingApprovel"
          element={
            <ProtectedRoute>
              <WaitingApprovel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/InsuranceProvider"
          element={
            <ProtectedRoute>
              <InsuranceProvider />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ForMailing"
          element={
            <ProtectedRoute>
              <ForMailing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/SupplierTable"
          element={
            <ProtectedRoute>
              <SupplierTable />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddSupplier"
          element={
            <ProtectedRoute>
              <AddSupplier />
            </ProtectedRoute>
          }
        />
        <Route
          path="/InventoryMang"
          element={
            <ProtectedRoute>
              <InventoryMang />
            </ProtectedRoute>
          }
        />
        <Route
          path="/InventoryItems"
          element={
            <ProtectedRoute>
              <InventoryItems />
            </ProtectedRoute>
          }
        />
        <Route
          path="/OfferPage"
          element={
            <ProtectedRoute>
              <OfferPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddOffer"
          element={
            <ProtectedRoute>
              <AddOffer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Dialated"
          element={
            <ProtectedRoute>
              <Dialated />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Keratometry"
          element={
            <ProtectedRoute>
              <Keratometry />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Pachymetry"
          element={
            <ProtectedRoute>
              <Pachymetry />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Eye"
          element={
            <ProtectedRoute>
              <Eye />
            </ProtectedRoute>
          }
        />
        <Route
          path="/CompanyPage"
          element={
            <ProtectedRoute>
              <Company />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddCompany"
          element={
            <ProtectedRoute>
              <AddCompany />
            </ProtectedRoute>
          }
        />
        <Route
          path="/UserPage"
          element={
            <ProtectedRoute>
              <User />
            </ProtectedRoute>
          }
        />
        <Route
          path="/AddUser"
          element={
            <ProtectedRoute>
              <AddUser />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ConsultationBill"
          element={
            <ProtectedRoute>
              <ConsultationBill />
            </ProtectedRoute>
          }
        />
        <Route
          path="/Addkit"
          element={
            <ProtectedRoute>
              <AddKit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/KitPage"
          element={
            <ProtectedRoute>
              <KitPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileContainer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ChangePassword"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />

        <Route
          path="/AddMedicinePage"
          element={
            <ProtectedRoute>
              <AddMedicinePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/MedicinePage"
          element={
            <ProtectedRoute>
              <MedicinePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/AddOpticals"
          element={
            <ProtectedRoute>
              <AddOpticals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/OpticalPage"
          element={
            <ProtectedRoute>
              <OpticalPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/surgery"
          element={
            <ProtectedRoute>
              <Surgery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-surgery"
          element={
            <ProtectedRoute>
              <AddSurgeryPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
