import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch, FiEdit, FiEye, FiTrash2 } from "react-icons/fi";
import axios from "axios";
import Navbar2 from "../../components/Navbar2";

// Public assets: place files in public/icons/ (TotalIcon.png, Lowicon.png, ExpiryIcon.png, OutIcon.png)
const TotalIcon = "/icons/TotalIcon.png";
const LowIcon = "/icons/Lowicon.png";
const ExpiryIcon = "/icons/ExpiryIcon.png";
const OutIcon = "/icons/OutIcon.png";
// ---------------------------------------------
//   SUPPLIER / INVENTORY TABLE COMPONENT
// ---------------------------------------------
function SupplierTable({ suppliers, deleteItem, navigate }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-4 text-lg">
        <thead className="bg-gray-800 h-[129px] text-white">
          <tr>
            <th className="px-6 py-3 text-left">Serial No</th>
            <th className="px-6 py-3 text-left">Supplier Name</th>
            <th className="px-6 py-3 text-left">Invoice ID</th>
            <th className="px-6 py-3 text-left">Date</th>
            <th className="px-6 py-3 text-left">Total Amt</th>
            <th className="px-6 py-3 text-left">Paid Amt</th>
            <th className="px-6 py-3 text-left">Credit</th>
            <th className="px-6 py-3 text-center">Mode</th>
            <th className="px-6 py-3 text-center">Purchase Type</th>
            <th className="px-6 py-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {suppliers.map((supplier) => (
            <tr
              key={supplier.id}
              className="bg-[#CBDCEB] h-[122px] shadow-md rounded-lg"
            >
              <td className="px-6 py-4 font-medium">{supplier.id}</td>
              <td className="px-6 py-4">{supplier.supplier}</td>
              <td className="px-6 py-4">{supplier.invoiceNo}</td>
              <td className="px-6 py-4">{supplier.invoiceDate}</td>
              <td className="px-6 py-4">{supplier.invoiceAmount}</td>
              <td className="px-6 py-4">{supplier.netAmount}</td>
              <td className="px-6 py-4">{supplier.gst}</td>
              <td className="px-6 py-4">{supplier.category}</td>
              <td className="px-6 py-4">{supplier.name}</td>
              <td className="px-6 py-4 flex justify-center gap-4">
                <FiEdit
                  className="text-blue-600 cursor-pointer hover:scale-110"
                  onClick={() =>
                    navigate(`/InventoryItems?id=${supplier.id}&mode=edit`)
                  }
                />

                <FiEye
                  className="text-green-600 cursor-pointer hover:scale-110"
                  onClick={() =>
                    navigate(`/InventoryItems?id=${supplier.id}&mode=view`)
                  }
                />

                <FiTrash2
                  className="text-red-600 cursor-pointer hover:scale-110"
                  onClick={() => deleteItem(supplier.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------
//           MAIN INVENTORY PAGE
// ---------------------------------------------
const InventoryManag = () => {
  const navigate = useNavigate();

  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const API_BASE = import.meta.env.VITE_API_BASE;

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filtered suppliers (excluding soft deleted)
  const filteredSuppliers = useMemo(() => {
    return suppliers
      .filter((s) => !s.isDeleted)
      .filter((s) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return [s.supplier, s.invoiceNo, s.category, s.name]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q));
      })
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [suppliers, search]);

  // FETCH DATA FROM BACKEND
  useEffect(() => {
    axios
      .get(`${API_BASE}/inventory/all`)
      .then((res) => {
        setSuppliers(res.data.data);
      })
      .catch((err) => {
        console.error("Error fetching inventory:", err);
      });
  }, []);

  // SOFT DELETE REQUEST
  const deleteItem = async (id) => {
    try {
      await axios.patch(`${API_BASE}/inventory/soft-delete/${id}`);

      // update UI locally
      setSuppliers((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, isDeleted: true } : item,
        ),
      );
    } catch (err) {
      console.error("Soft delete failed:", err);
    }
  };

  return (
    <div>
      <Navbar2 />
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">INVENTORY MANAGEMENT SYSTEM</h1>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-[#CBDCEB] rounded-2xl p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="bg-[#96E8B699] rounded-full w-[60px] h-[60px] flex justify-center items-center">
                <img src={TotalIcon} alt="" />
              </div>
              <h1 className="text-lg font-bold">Total Items</h1>
            </div>
            <p className="text-lg mt-1">Total Items in Stock</p>
            <h1 className="text-2xl font-extrabold mt-4 text-right">
              {suppliers.filter((i) => !i.isDeleted).length}
            </h1>
          </div>

          <div className="bg-[#CBDCEB] rounded-2xl p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="bg-[#F6FF0059] rounded-full w-[60px] h-[60px] flex justify-center items-center">
                <img src={LowIcon} alt="" />
              </div>
              <h1 className="text-lg font-bold">Low Stock Items</h1>
            </div>
            <p className="text-lg mt-1">Number of items that are running low</p>
            <h1 className="text-2xl font-extrabold mt-4 text-right">
              {suppliers.filter((i) => !i.isDeleted && i.qty <= 5).length}
            </h1>
          </div>

          <div className="bg-[#CBDCEB] rounded-2xl p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="bg-[#FF9C9C] rounded-full w-[60px] h-[60px] flex justify-center items-center">
                <img src={ExpiryIcon} alt="" />
              </div>
              <h1 className="text-lg font-bold">Expired Items</h1>
            </div>
            <p className="text-lg mt-1">Number of items past expiration date</p>
            <h1 className="text-2xl font-extrabold mt-4 text-right">
              {
                suppliers.filter(
                  (i) => !i.isDeleted && new Date(i.expDate) < new Date(),
                ).length
              }
            </h1>
          </div>

          <div className="bg-[#CBDCEB] rounded-2xl p-6 flex flex-col">
            <div className="flex items-center gap-3">
              <div className="bg-[#00000061] rounded-full w-[60px] h-[60px] flex justify-center items-center">
                <img src={OutIcon} alt="" />
              </div>
              <h1 className="text-lg font-bold">Out of Stock</h1>
            </div>
            <p className="text-lg mt-1">Items currently out of stock</p>
            <h1 className="text-2xl font-extrabold mt-4 text-right">
              {suppliers.filter((i) => !i.isDeleted && i.qty === 0).length}
            </h1>
          </div>
        </div>

        <h1 className="text-3xl font-semibold mb-4">
          Complete Hospital Inventory Table
        </h1>

        <div className="flex justify-end items-center gap-4 mb-4">
          <div className="flex items-center border rounded-lg px-3 py-2 bg-white shadow-sm w-1/3">
            <FiSearch className="text-gray-500 mr-2" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1); // Reset page on search
              }}
              className="outline-none flex-1 text-gray-700"
            />
          </div>

          <button
            onClick={() => navigate("/InventoryItems")}
            className="bg-green-600 text-xl text-white px-5 py-2 rounded-full font-semibold"
          >
            + Add Item
          </button>
        </div>

        <SupplierTable
          suppliers={(() => {
            const indexOfLastItem = currentPage * itemsPerPage;
            const indexOfFirstItem = indexOfLastItem - itemsPerPage;
            return filteredSuppliers.slice(indexOfFirstItem, indexOfLastItem);
          })()}
          deleteItem={deleteItem}
          navigate={navigate}
        />

        {/* Pagination Controls */}
        {(() => {
          const totalPages = Math.ceil(filteredSuppliers.length / itemsPerPage);
          if (totalPages <= 1) return null;

          return (
            <div className="flex justify-center items-center gap-2 mt-8 mb-8">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg border ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                } transition-colors`}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (number) => (
                  <button
                    key={number}
                    onClick={() => setCurrentPage(number)}
                    className={`px-4 py-2 rounded-lg border ${
                      currentPage === number
                        ? "bg-[#7E4363] text-white border-[#7E4363]"
                        : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                    } transition-colors`}
                  >
                    {number}
                  </button>
                ),
              )}
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg border ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-[#7E4363] hover:bg-[#7E4363] hover:text-white border-[#7E4363]"
                } transition-colors`}
              >
                Next
              </button>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default InventoryManag;
