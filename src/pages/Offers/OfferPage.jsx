import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";
import Navbar2 from "../../components/Navbar2";
const OfferPage = () => {
  const navigate = useNavigate();
  const API_BASE = import.meta.env.VITE_API_BASE;
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  /** 📄 PAGINATION LOGIC */
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredOffers = useMemo(() => {
    const q = search.toLowerCase();
    return offers
      .filter((offer) =>
        [offer.id, offer.offer_name, offer.offer_type, offer.company?.name]
          .filter(Boolean)
          .some((field) => field.toString().toLowerCase().includes(q)),
      )
      .sort((a, b) => (b.id || 0) - (a.id || 0));
  }, [offers, search]);

  // Fetch offers from backend with token
  const fetchOffers = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(`${API_BASE}/offers/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error("Failed to fetch offers");
      const data = await response.json();
      setOffers(data); // Backend should include company info in the offer object
    } catch (err) {
      console.error("Error fetching offers:", err);
      alert("❌ Failed to fetch offers. Check login token.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleEdit = (offer) =>
    navigate("/AddOffer", { state: { offer, mode: "edit" } });
  const handleView = (offer) =>
    navigate("/AddOffer", { state: { offer, mode: "view" } });

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this offer?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_BASE}/offers/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete offer");
      setOffers((prev) => prev.filter((o) => o.id !== id));
      alert("Offer deleted successfully");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddItem = () => navigate("/AddOffer");

  if (loading) return <p className="text-center py-10">Loading offers...</p>;

  return (
    <div>
      <Navbar2 />
      <div className="responsive-container mt-6 sm:mt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Offer Details
          </h1>
          <button
            onClick={handleAddItem}
            className="w-full sm:w-auto bg-[#7E4363] text-white text-lg px-6 py-3 sm:px-10 sm:py-4 rounded-lg shadow-md hover:bg-[#9b5778] transition duration-300"
          >
            + ADD NEW OFFER
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Search offers..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1); // Reset page on search
            }}
            className="p-3 rounded-full w-full sm:w-1/2 lg:w-1/3 border border-gray-300 focus:ring-2 focus:ring-[#7E4363]/20 outline-none transition-all"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-7 overflow-x-auto">
          <table
            className="w-full border-separate"
            style={{ minWidth: "800px", borderSpacing: "0" }}
          >
            <thead className="bg-[#7E4363] text-white uppercase tracking-wider text-sm font-semibold">
              <tr>
                <th className="px-6 py-5 text-left">Offer ID</th>
                <th className="px-6 py-5 text-left">Company</th>
                <th className="px-6 py-5 text-left">Offer Name</th>
                <th className="px-6 py-5 text-left">Eligible Items</th>
                <th className="px-6 py-5 text-left">Eligible Age</th>
                <th className="px-6 py-5 text-left">Eligible Gender</th>
                <th className="px-6 py-5 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="text-gray-700">
              {(() => {
                const indexOfLastItem = currentPage * itemsPerPage;
                const indexOfFirstItem = indexOfLastItem - itemsPerPage;
                const currentItems = filteredOffers.slice(
                  indexOfFirstItem,
                  indexOfLastItem,
                );
                const totalPages = Math.ceil(
                  filteredOffers.length / itemsPerPage,
                );

                if (filteredOffers.length === 0) {
                  return (
                    <tr>
                      <td
                        colSpan="12"
                        className="text-center py-10 text-gray-500"
                      >
                        No offers found.
                      </td>
                    </tr>
                  );
                }

                return (
                  <>
                    {currentItems.map((offer, index) => (
                      <tr
                        key={offer.id}
                        className={`border-b transition duration-200 ${
                          index % 2 === 0 ? "bg-gray-50" : "bg-white"
                        } hover:bg-gray-100`}
                      >
                        <td className="px-6 py-4">{offer.id}</td>
                        <td className="px-6 py-4">
                          {offer.company?.name || "N/A"}
                        </td>
                        <td className="px-6 py-4 font-medium">
                          {offer.offer_name}
                        </td>
                        <td className="px-6 py-4">
                          {offer.offer_eligibile_items}
                        </td>
                        <td className="px-6 py-4">
                          {offer.offer_min_eligible} -{" "}
                          {offer.offer_max_eligible}
                        </td>
                        <td className="px-6 py-4">{offer.offer_gender}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4 whitespace-nowrap flex-nowrap">
                            <button
                              className="text-blue-500 hover:text-blue-700 transition-colors"
                              onClick={() => handleView(offer)}
                              title="View"
                            >
                              <FaEye size={20} />
                            </button>
                            <button
                              className="text-green-500 hover:text-green-700 transition-colors"
                              onClick={() => handleEdit(offer)}
                              title="Edit"
                            >
                              <FaEdit size={20} />
                            </button>
                            <button
                              className="text-red-600 hover:text-red-800 transition-colors"
                              onClick={() => handleDelete(offer.id)}
                              title="Delete"
                            >
                              <FaTrashAlt size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </>
                );
              })()}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {(() => {
          const totalPages = Math.ceil(filteredOffers.length / itemsPerPage);
          if (totalPages <= 1) return null;

          return (
            <div className="flex justify-center items-center gap-2 mb-8">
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

export default OfferPage;
