// InventoryItems.jsx
import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FaSearch, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import Swal from "sweetalert2";

const API_BASE = import.meta.env.VITE_API_BASE; // adjust if your FastAPI runs elsewhere

const PurchaseEntry = () => {
  // invoice / page-level
  const [supplier, setSupplier] = useState("");
  const [purchaseType, setPurchaseType] = useState("cash");

  const [invoiceForm, setInvoiceForm] = useState({
    invoiceNo: "",
    invoiceDate: "",
    poId: "",
    invoiceAmount: "",
  });

  // products array: when loading from DB each product will include id (inventory row id)
  const [products, setProducts] = useState([]);

  // product form (single product editor). If editing an existing product, productForm._id will be present
  const [productForm, setProductForm] = useState({
    _id: null, // inventory row id when editing existing product
    name: "",
    category: "",
    batch: "",
    expDate: "",
    packing: "10",
    packingStrip: "Strip",
    qty: "",
    free: "",
    total: "",
    ptr: "",
    ptrStrip: "Strip",
    mrp: "",
    mrpStrip: "Strip",
    saleRate: "",
    gst: "",
    discount: "",
    netAmount: "",
  });

  const [taxForm, setTaxForm] = useState({
    taxScheme: "GST 18%",
    hsnCode: "",
    ptrDiscount: "",
    prevPRate: "",
    prevFree: "",
    prevMRP: "",
    taxAmount: "",
    taxFree: "",
    grossAmount: "",
    amount: "",
  });

  const [editingIndex, setEditingIndex] = useState(null);

  // url params
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("id"); // inventory row id used to open specific invoice/product row
  const mode = searchParams.get("mode"); // "edit" | "view"
  const isEditingExisting = !!editId; // true if opened as edit/view

  // dropdown options
  const [supplierOptions, setSupplierOptions] = useState([]);
  const [productNameOptions, setProductNameOptions] = useState([]);
  const [allProducts, setAllProducts] = useState([]); // Store products with categories
  const [tableCategoryFilter, setTableCategoryFilter] = useState("All");

  // loading flags
  const [loading, setLoading] = useState(false);

  // validation errors
  const [invoiceErrors, setInvoiceErrors] = useState({});
  const [productErrors, setProductErrors] = useState({});
  const [taxErrors, setTaxErrors] = useState({});

  // ------------------ helpers ------------------
  const sanitizeNumber = (v) => {
    if (v === "" || v === null || v === undefined) return null;
    // if already number
    if (typeof v === "number") return v;
    const n = Number(String(v).replace(/[^0-9.\-]+/g, ""));
    return Number.isNaN(n) ? null : n;
  };

  const numericizeProductForSend = (p) => ({
    name: p.name,
    category: p.category,
    batch: p.batch,
    expDate: p.expDate,
    packing: p.packing,
    qty: sanitizeNumber(p.qty),
    free: sanitizeNumber(p.free),
    total: sanitizeNumber(p.total),
    ptr: sanitizeNumber(p.ptr),
    ptrStrip: p.ptrStrip,
    mrp: sanitizeNumber(p.mrp),
    mrpStrip: p.mrpStrip,
    saleRate: sanitizeNumber(p.saleRate),
    gst: sanitizeNumber(p.gst),
    discount: sanitizeNumber(p.discount),
    netAmount: sanitizeNumber(p.netAmount),
  });

  // compute derived fields: Total and MRP per your rules:
  // - MRP = Invoice Amount * Packing
  // - Total = Packing * Qty + Free
  const computeDerivedForProduct = (prod, invAmount) => {
    const next = { ...prod };
    const packingNum = sanitizeNumber(next.packing);
    const qtyNum = sanitizeNumber(next.qty);
    const freeNum = sanitizeNumber(next.free);
    const invoiceAmountNum = sanitizeNumber(invAmount);

    // Total = packing * qty + free  (only compute when packing and qty available)
    if (packingNum !== null && qtyNum !== null) {
      const totalNum = packingNum * qtyNum + (freeNum || 0);
      // if it's integer, keep integer else keep decimal
      next.total = Number.isFinite(totalNum) ? totalNum : "";
    } else if (freeNum !== null && (packingNum === null || qtyNum === null)) {
      // fallback: if packing/qty not given but free is given, at least use free as total
      next.total = freeNum;
    } else {
      next.total = "";
    }

    // MRP calculation:
    // If mrpStrip is "Unit", use (Invoice Amount / Total Qty) to get price per individual tablet/unit
    // Else use (Invoice Amount / Unit Qty) to get price per Strip/Box
    if (invoiceAmountNum !== null) {
      const totalNum = sanitizeNumber(next.total);
      if (next.mrpStrip === "Unit") {
        if (totalNum !== null && totalNum > 0) {
          const unitPrice = invoiceAmountNum / totalNum;
          next.mrp = Number.isFinite(unitPrice)
            ? parseFloat(unitPrice.toFixed(2))
            : "";
        } else {
          next.mrp = "";
        }
      } else if (qtyNum !== null && qtyNum > 0) {
        const packPrice = invoiceAmountNum / qtyNum;
        next.mrp = Number.isFinite(packPrice)
          ? parseFloat(packPrice.toFixed(2))
          : "";
      } else {
        next.mrp = "";
      }
    } else {
      next.mrp = "";
    }

    return next;
  };

  // ------------------ fetch dropdown options ------------------
  useEffect(() => {
    const fetchLists = async () => {
      try {
        // 1. Fetch Suppliers
        let sList = [];
        const supplierEndpoints = [
          `${API_BASE}/suppliers`,
          `${API_BASE}/suppliers/all`,
          `${API_BASE}/suppliers/list`,
        ];
        for (const ep of supplierEndpoints) {
          try {
            const r = await axios.get(ep);
            const arr = Array.isArray(r.data)
              ? r.data
              : Array.isArray(r.data.data)
                ? r.data.data
                : null;
            if (arr) {
              sList = arr.map(
                (x) => x.companyname ?? x.name ?? x.company ?? "",
              );
              break;
            }
          } catch {
            continue;
          }
        }

        // 2. Fetch Products from multiple sources
        let medicineList = [];
        let opticalList = [];
        let inventoryDerivedList = [];

        // a. Medicines
        const medEndpoints = [
          `${API_BASE}/medicines`,
          `${API_BASE}/medicine`,
          `${API_BASE}/medicines/all`,
          `${API_BASE}/medicine/all`,
        ];
        for (const ep of medEndpoints) {
          try {
            const r = await axios.get(ep);
            const arr = Array.isArray(r.data)
              ? r.data
              : Array.isArray(r.data.data)
                ? r.data.data
                : null;
            if (arr) {
              medicineList = arr.map((x) => ({
                name: x.name ?? x.productName ?? "",
                category: "Medicine",
              }));
              break;
            }
          } catch {
            continue;
          }
        }

        // b. Opticals
        try {
          const rOpt = await axios.get(`${API_BASE}/opticals`);
          const arrOpt = Array.isArray(rOpt.data)
            ? rOpt.data
            : Array.isArray(rOpt.data.data)
              ? rOpt.data.data
              : null;
          if (arrOpt) {
            opticalList = arrOpt.map((x) => {
              const cat = (x.category || "").toLowerCase();
              let finalCat = "Lens";
              if (cat.includes("frame")) finalCat = "Frames";
              else if (cat.includes("lens")) finalCat = "Lens";
              else if (cat.includes("medicine")) finalCat = "Medicine";
              return { name: x.name ?? "", category: finalCat };
            });
          }
        } catch {
          /* continue */
        }

        // c. Inventory Fallback & Suppliers Fallback
        try {
          const inv = await axios.get(`${API_BASE}/inventory/all`);
          const invData = inv?.data?.data ?? inv?.data ?? [];

          if (sList.length === 0) {
            sList = Array.from(
              new Set(invData.map((r) => r.supplier).filter(Boolean)),
            );
          }

          const productsUnique = Array.from(
            new Set(invData.map((r) => r.name).filter(Boolean)),
          );
          inventoryDerivedList = productsUnique.map((name) => {
            const row = invData.find((r) => r.name === name);
            const cat = (row?.category || "").toLowerCase();
            let finalCat = "Medicine";
            if (cat.includes("frame")) finalCat = "Frames";
            else if (cat.includes("lens")) finalCat = "Lens";
            return { name, category: finalCat };
          });
        } catch (err) {
          console.warn("Derived list fetch failed", err);
        }

        // Merge all products and remove duplicates
        const combined = [
          ...medicineList,
          ...opticalList,
          ...inventoryDerivedList,
        ];
        const uniqueProducts = [];
        const seen = new Set();
        for (const p of combined) {
          const compositeKey = `${p.name}|${p.category}`;
          if (!seen.has(compositeKey) && p.name) {
            seen.add(compositeKey);
            uniqueProducts.push(p);
          }
        }

        setSupplierOptions(sList);
        setAllProducts(uniqueProducts);
        setProductNameOptions(uniqueProducts.map((p) => p.name));
      } catch (err) {
        console.error("Error in fetchLists:", err);
      }
    };

    fetchLists();
  }, []);

  // ------------------ fetch existing invoice/product(s) when opened with id ------------------
  useEffect(() => {
    if (!editId) return;

    const fetchExistingData = async (id) => {
      setLoading(true);
      try {
        // fetch single row by id (should exist on your backend)
        const resSingle = await axios.get(`${API_BASE}/inventory/get/${id}`);
        const data = resSingle?.data?.data ?? resSingle?.data ?? null;
        if (!data) {
          console.warn("No data returned for inventory/get", resSingle.data);
          setLoading(false);
          return;
        }

        // fill invoice-level fields from this row
        setSupplier(data.supplier ?? "");
        setPurchaseType(data.purchaseType ?? "cash");
        setInvoiceForm({
          invoiceNo: data.invoiceNo ?? "",
          invoiceDate: data.invoiceDate ?? "",
          poId: data.poId ?? "",
          invoiceAmount: data.invoiceAmount ?? "",
        });

        // fill tax section (if available)
        setTaxForm({
          taxScheme: data.taxScheme ?? "GST 18%",
          hsnCode: data.hsnCode ?? "",
          ptrDiscount: data.ptrDiscount ?? "",
          prevPRate: data.prevPRate ?? "",
          prevFree: data.prevFree ?? "",
          prevMRP: data.prevMRP ?? "",
          taxAmount: data.taxAmount ?? "",
          taxFree: data.taxFree ?? "",
          grossAmount: data.grossAmount ?? "",
          amount: data.amount ?? "",
        });

        // fetch all inventory rows for the same invoiceNo so we get all products for that invoice
        const invoiceNo = data.invoiceNo;
        let allRows = [];
        try {
          const resAll = await axios.get(`${API_BASE}/inventory/all`);
          const arr = resAll?.data?.data ?? resAll?.data ?? [];
          // filter rows with same invoiceNo (exact match)
          allRows = arr.filter(
            (r) => (r.invoiceNo ?? "") === (invoiceNo ?? ""),
          );
        } catch (err) {
          // if /inventory/all not available, fall back to single row
          console.warn(
            "Could not fetch inventory/all, falling back to single row",
            err,
          );
          allRows = [data];
        }

        // map rows to product objects (keep id so we can update/delete individual product rows)
        const mappedProducts = allRows.map((r) => ({
          _id: r.id ?? null,
          name: r.name ?? "",
          category: r.category ?? "",
          batch: r.batch ?? "",
          expDate: r.expDate ?? "",
          packing: r.packing ?? "",
          qty: r.qty ?? "",
          free: r.free ?? "",
          total: r.total ?? "",
          ptr: r.ptr ?? "",
          ptrStrip: r.ptrStrip ?? "",
          mrp: r.mrp ?? "",
          mrpStrip: r.mrpStrip ?? "",
          saleRate: r.saleRate ?? "",
          gst: r.gst ?? "",
          discount: r.discount ?? "",
          netAmount: r.netAmount ?? "",
        }));
        setProducts(mappedProducts);

        // if url mode=view, lock fields? we'll just leave UI as-is but you can add readOnly if needed
      } catch (err) {
        console.error("Fetch existing inventory error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExistingData(editId);
  }, [editId]);

  // ------------------ input handlers ------------------
  const handleInvoiceChange = (e) => {
    const { name, value } = e.target;
    // update invoice form
    setInvoiceForm((prev) => ({ ...prev, [name]: value }));

    // clear error for this field
    if (invoiceErrors[name]) {
      setInvoiceErrors((prev) => ({ ...prev, [name]: null }));
    }

    // also update derived product MRP immediately based on new invoice amount and current packing
    if (name === "invoiceAmount") {
      // compute derived for current productForm using new invoice amount
      setProductForm((prevProd) => {
        const updated = computeDerivedForProduct(prevProd, value);
        // only set if different to avoid loops
        if (JSON.stringify(updated) !== JSON.stringify(prevProd))
          return updated;
        return prevProd;
      });
    }
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;

    // Build next product form state synchronously and compute derived fields
    let next = { ...productForm, [name]: value };

    // Reset product name if category changes to avoid mismatched data
    if (name === "category") {
      next.name = "";
    }

    // Set packing to 1 if Unit is selected
    if (name === "packingStrip") {
      next.ptrStrip = value;
      next.mrpStrip = value;
      if (value === "Unit") {
        next.packing = "1";
      } else if (next.packing === "1") {
        // If selecting Strip/Box, maybe default to 10 if it was 1
        next.packing = "10";
      }
    }

    // clear error
    if (productErrors[name]) {
      setProductErrors((prev) => ({ ...prev, [name]: null }));
    }

    // compute derived using current invoiceForm.invoiceAmount
    const updated = computeDerivedForProduct(next, invoiceForm.invoiceAmount);
    setProductForm(updated);
  };

  const handleTaxChange = (e) => {
    const { name, value } = e.target;
    setTaxForm({ ...taxForm, [name]: value });

    // clear error
    if (taxErrors[name]) {
      setTaxErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Recompute derived fields whenever packing/qty/free or invoice amount changes (keeps things consistent)
  useEffect(() => {
    const recomputed = computeDerivedForProduct(
      productForm,
      invoiceForm.invoiceAmount,
    );
    // update only if changed
    if (JSON.stringify(recomputed) !== JSON.stringify(productForm)) {
      setProductForm(recomputed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    productForm.packing,
    productForm.packingStrip,
    productForm.qty,
    productForm.free,
    productForm.mrpStrip,
    invoiceForm.invoiceAmount,
  ]);

  // ------------------ local product add/update ------------------
  const addOrUpdateProductLocal = () => {
    if (editingIndex !== null && editingIndex >= 0) {
      const newProducts = [...products];
      // preserve _id if exists (so backend update knows which row)
      newProducts[editingIndex] = {
        ...newProducts[editingIndex],
        ...productForm,
      };
      setProducts(newProducts);
      setEditingIndex(null);
      resetProductForm();
      return newProducts[editingIndex];
    } else {
      const newItem = { ...productForm };
      setProducts((prev) => [...prev, newItem]);
      resetProductForm();
      return newItem;
    }
  };

  // ------------------ API: add product (new invoice or new product for existing invoice) ------------------
  const sendAddProductToServer = async (productObj) => {
    const payload = {
      supplier,
      purchaseType,
      invoiceNo: invoiceForm.invoiceNo,
      invoiceDate: invoiceForm.invoiceDate,
      poId: invoiceForm.poId,
      invoiceAmount: sanitizeNumber(invoiceForm.invoiceAmount),
      product: numericizeProductForSend(productObj),
      tax: {}, // not sending tax here
    };

    const res = await axios.post(`${API_BASE}/purchase/add-product`, payload);
    return res?.data ?? null;
  };

  // ------------------ API: update single inventory row (product) ------------------
  const sendUpdateProductToServer = async (productObj) => {
    // productObj._id must be set
    if (!productObj._id) throw new Error("Product missing _id for update");
    // build payload with product fields only
    const payload = numericizeProductForSend(productObj);
    const res = await axios.put(
      `${API_BASE}/inventory/update/${productObj._id}`,
      payload,
    );
    return res?.data ?? null;
  };

  // ------------------ validations ------------------
  const validateInvoice = () => {
    const errs = {};
    if (!supplier) errs.supplier = "Supplier is required";
    if (!invoiceForm.invoiceNo.trim())
      errs.invoiceNo = "Invoice No is required";
    if (!invoiceForm.invoiceDate) errs.invoiceDate = "Invoice Date is required";
    if (!invoiceForm.invoiceAmount) {
      errs.invoiceAmount = "Amount is required";
    } else if (sanitizeNumber(invoiceForm.invoiceAmount) <= 0) {
      errs.invoiceAmount = "Amount must be more than zero";
    }

    setInvoiceErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateProduct = () => {
    const errs = {};
    if (!productForm.category) errs.category = "Category is required";
    if (!productForm.name) errs.name = "Product Name is required";
    if (!productForm.batch.trim()) errs.batch = "Batch is required";
    if (!productForm.expDate) errs.expDate = "Expiry is required";

    const qtyVal = sanitizeNumber(productForm.qty);
    if (qtyVal === null) errs.qty = "Quantity is required";
    else if (qtyVal <= 0) errs.qty = "Quantity must be more than zero";

    const freeVal = sanitizeNumber(productForm.free);
    if (freeVal !== null && freeVal < 0)
      errs.free = "Free Qty cannot be negative";
    else if (freeVal !== null && freeVal === 0)
      errs.free = "Free Qty must be more than zero";
    // If user wants Free Qty > 0, then we check if it is provided and > 0 if not empty
    if (productForm.free !== "" && sanitizeNumber(productForm.free) <= 0) {
      errs.free = "Free Qty must be more than zero";
    }

    const totalVal = sanitizeNumber(productForm.total);
    if (totalVal === null || totalVal <= 0)
      errs.total = "Total Qty must be more than zero";

    const ptrVal = sanitizeNumber(productForm.ptr);
    if (!productForm.ptr) errs.ptr = "PTR is required";
    else if (ptrVal <= 0) errs.ptr = "PTR must be more than zero";

    if (!productForm.mrp) errs.mrp = "MRP is required";
    else if (sanitizeNumber(productForm.mrp) <= 0)
      errs.mrp = "MRP must be more than zero";

    const saleRateVal = sanitizeNumber(productForm.saleRate);
    if (productForm.saleRate !== "" && saleRateVal <= 0) {
      errs.saleRate = "Sale Rate must be more than zero";
    }

    setProductErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateTax = () => {
    const errs = {};
    if (!taxForm.taxScheme) errs.taxScheme = "Tax Scheme is required";
    if (!taxForm.amount) errs.taxAmount = "Total amount is required";

    setTaxErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ------------------ master product button handler ------------------
  const handleProductButton = async () => {
    // 1. validate invoice first (need invoice data to save a product)
    if (!validateInvoice()) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please complete invoice details first.",
      });
      return;
    }
    // 2. validate product entry
    if (!validateProduct()) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Please complete product details.",
      });
      return;
    }

    // If editing an existing product row in the table (editingIndex set)
    if (editingIndex !== null && products[editingIndex]) {
      // This is an update of an existing product item in table
      const updatedLocal = addOrUpdateProductLocal(); // updates local array and returns item (may include _id)
      // If that item has an _id (existing DB row) -> update server row
      if (updatedLocal && updatedLocal._id) {
        try {
          await sendUpdateProductToServer(updatedLocal);
          Swal.fire({
            icon: "success",
            title: "Success",
            text: "Product updated successfully.",
          });
        } catch (err) {
          console.error("Update product failed:", err);
          Swal.fire({
            icon: "error",
            title: "Error",
            text: "Failed to update product on server.",
          });
        }
      } else if (isEditingExisting) {
        // editing invoice but product had no _id (maybe it was a locally added product previously) -> add to server
        try {
          const serverRes = await sendAddProductToServer(updatedLocal);
          // if server returns created id, attach it to local product
          const createdId = serverRes?.id ?? serverRes?.data?.id ?? null;
          if (createdId) {
            setProducts((prev) =>
              prev.map((p) =>
                p === updatedLocal ? { ...p, _id: createdId } : p,
              ),
            );
          }
          alert("Product added to existing invoice.");
        } catch (err) {
          console.error("Add product (existing invoice) failed:", err);
          alert("Failed to add product on server.");
        }
      }
      return;
    }

    // Not editing a product row: either adding new product (new invoice) OR adding product to existing invoice
    if (isEditingExisting) {
      // Add new product to existing invoice on server
      const localAdded = addOrUpdateProductLocal(); // adds to local products
      try {
        const serverRes = await sendAddProductToServer(localAdded);
        const createdId = serverRes?.id ?? serverRes?.data?.id ?? null;
        if (createdId) {
          // attach id to the last product (the one we just added)
          setProducts((prev) => {
            const clone = [...prev];
            clone[clone.length - 1] = {
              ...clone[clone.length - 1],
              _id: createdId,
            };
            return clone;
          });
        }
        alert("Product added to existing invoice.");
      } catch (err) {
        console.error("Add product to existing invoice failed:", err);
        alert("Failed to add product to server.");
      }
      return;
    }

    // Normal: adding product for a new invoice/session
    const localAdded = addOrUpdateProductLocal(); // local only
    try {
      await sendAddProductToServer(localAdded);
      alert("Product + invoice saved successfully.");
    } catch (err) {
      console.error("Add product error (new):", err);
      alert(
        "Error saving product: " +
          (err?.response?.data
            ? JSON.stringify(err.response.data)
            : err.message),
      );
    }
  };

  // ------------------ update inventory (invoice-level & tax) for editId ------------------
  const handleUpdateInventory = async () => {
    if (!editId) {
      alert("No edit id provided.");
      return;
    }

    // Build payload - only send fields that are allowed/expected by your backend update API
    const payload = {
      supplier,
      purchaseType,
      invoiceNo: invoiceForm.invoiceNo,
      invoiceDate: invoiceForm.invoiceDate,
      poId: invoiceForm.poId,
      invoiceAmount: sanitizeNumber(invoiceForm.invoiceAmount),
      // tax fields
      taxScheme: taxForm.taxScheme,
      hsnCode: taxForm.hsnCode,
      ptrDiscount: sanitizeNumber(taxForm.ptrDiscount),
      prevPRate: sanitizeNumber(taxForm.prevPRate),
      prevFree: sanitizeNumber(taxForm.prevFree),
      prevMRP: sanitizeNumber(taxForm.prevMRP),
      taxAmount: sanitizeNumber(taxForm.taxAmount),
      taxFree: sanitizeNumber(taxForm.taxFree),
      grossAmount: sanitizeNumber(taxForm.grossAmount),
      amount: sanitizeNumber(taxForm.amount),
    };

    try {
      await axios.put(`${API_BASE}/inventory/update/${editId}`, payload);
      alert("Invoice / tax updated successfully!");
    } catch (err) {
      console.error("Update inventory failed:", err);
      alert(
        "Update failed: " +
          (err?.response?.data
            ? JSON.stringify(err.response.data)
            : err.message),
      );
    }
  };

  // ------------------ master tax button handler (Add vs Update) ------------------
  const handleTaxButton = async () => {
    if (!validateInvoice()) return;
    if (!validateTax()) return;

    if (isEditingExisting) {
      // update invoice row on server (editId)
      await handleUpdateInventory();
    } else {
      // normal add tax behavior: post to purchase/add-tax (applies tax to rows by invoiceNo)
      if (!invoiceForm.invoiceNo) {
        alert(
          "Please enter Invoice Number before saving Tax (invoiceNo is required).",
        );
        return;
      }
      const payload = {
        supplier,
        purchaseType,
        invoiceNo: invoiceForm.invoiceNo,
        invoiceDate: invoiceForm.invoiceDate,
        poId: invoiceForm.poId,
        invoiceAmount: sanitizeNumber(invoiceForm.invoiceAmount),
        products: products.map((p) => numericizeProductForSend(p)),
        tax: {
          taxScheme: taxForm.taxScheme,
          hsnCode: taxForm.hsnCode,
          ptrDiscount: sanitizeNumber(taxForm.ptrDiscount),
          prevPRate: sanitizeNumber(taxForm.prevPRate),
          prevFree: sanitizeNumber(taxForm.prevFree),
          prevMRP: sanitizeNumber(taxForm.prevMRP),
          taxAmount: sanitizeNumber(taxForm.taxAmount),
          taxFree: sanitizeNumber(taxForm.taxFree),
          grossAmount: sanitizeNumber(taxForm.grossAmount),
          amount: sanitizeNumber(taxForm.amount),
        },
      };

      try {
        const res = await axios.post(`${API_BASE}/purchase/add-tax`, payload);
        console.log("Add tax response:", res.data);
        alert("Tax saved to successfully" + invoiceForm.invoiceNo);
      } catch (err) {
        console.error("Add tax error (full):", err);
        alert(
          "Error saving tax: " +
            (err?.response?.data
              ? JSON.stringify(err.response.data)
              : err.message),
        );
      }
    }
  };

  // ------------------ edit product row from table ------------------
  const handleEditProduct = (index) => {
    const p = products[index];
    if (!p) return;
    setProductForm({ ...p }); // include _id if present
    setEditingIndex(index);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ------------------ delete product (soft/hard) ------------------
  const handleDeleteProduct = async (index) => {
    const p = products[index];
    if (!p) return;
    if (!confirm("Delete this product?")) return;

    // if product exists on server (has _id) call delete endpoint, else remove locally
    if (p._id) {
      try {
        await axios.delete(`${API_BASE}/inventory/delete/${p._id}`); // backend should implement delete or soft-delete
        setProducts((prev) => prev.filter((_, i) => i !== index));
        alert("Deleted product on server.");
      } catch (err) {
        console.error("Delete product failed:", err);
        alert("Failed to delete on server.");
      }
    } else {
      // only local
      setProducts((prev) => prev.filter((_, i) => i !== index));
    }

    if (editingIndex === index) resetProductForm();
    else if (editingIndex !== null && editingIndex > index)
      setEditingIndex(editingIndex - 1);
  };

  // ------------------ utilities ------------------
  const resetProductForm = () => {
    setProductForm({
      _id: null,
      name: "",
      category: "",
      batch: "",
      expDate: "",
      packing: "10",
      packingStrip: "Strip",
      qty: "",
      free: "",
      total: "",
      ptr: "",
      ptrStrip: "Strip",
      mrp: "",
      mrpStrip: "Strip",
      saleRate: "",
      gst: "",
      discount: "",
      netAmount: "",
    });
    setEditingIndex(null);
  };

  const handleRefreshProductSection = () => {
    resetProductForm();
  };

  // ------------------ component JSX ------------------
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Purchase Entry</h1>

      <div className="bg-[#F7DACD] shadow-md p-6 rounded-xl">
        {/* INVOICE DETAILS */}
        <h2 className="text-lg font-semibold mb-4">Invoice Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="font-medium">Supplier</label>

            <select
              value={supplier}
              onChange={(e) => {
                setSupplier(e.target.value);
                if (invoiceErrors.supplier)
                  setInvoiceErrors((prev) => ({ ...prev, supplier: null }));
              }}
              className={`w-full p-2 border rounded mt-1 ${
                invoiceErrors.supplier
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
            >
              <option value="">Select Supplier</option>
              {supplierOptions.map((s, idx) => (
                <option key={idx} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {invoiceErrors.supplier && (
              <p className="text-red-500 text-xs mt-1">
                {invoiceErrors.supplier}
              </p>
            )}
          </div>

          <div>
            <label className="font-medium">Invoice Number</label>
            <input
              name="invoiceNo"
              value={invoiceForm.invoiceNo}
              onChange={handleInvoiceChange}
              type="text"
              className={`w-full p-2 border rounded mt-1 ${
                invoiceErrors.invoiceNo
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
            />
            {invoiceErrors.invoiceNo && (
              <p className="text-red-500 text-xs mt-1">
                {invoiceErrors.invoiceNo}
              </p>
            )}
          </div>

          <div>
            <label className="font-medium">Invoice Date</label>
            <input
              name="invoiceDate"
              value={invoiceForm.invoiceDate}
              onChange={handleInvoiceChange}
              type="date"
              className={`w-full p-2 border rounded mt-1 ${
                invoiceErrors.invoiceDate
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
            />
            {invoiceErrors.invoiceDate && (
              <p className="text-red-500 text-xs mt-1">
                {invoiceErrors.invoiceDate}
              </p>
            )}
          </div>

          <div>
            <label className="font-medium">Purchase Type</label>
            <select
              name="purchaseTypeLocal"
              className="w-full p-2 border rounded mt-1"
              onChange={(e) => setPurchaseType(e.target.value)}
              value={purchaseType}
            >
              <option value="regular">Regular</option>
              <option value="return">Return</option>
              <option value="exchange">Exchange</option>
            </select>
          </div>

          <div className="relative">
            <label className="font-medium">Purchase Order ID</label>
            <input
              name="poId"
              value={invoiceForm.poId}
              onChange={handleInvoiceChange}
              type="text"
              className="w-full p-2 border rounded mt-1 pr-10"
            />
            <FaSearch className="absolute right-3 top-10 text-gray-500 cursor-pointer" />
          </div>

          <div>
            <label className="font-medium">Invoice Amount</label>
            <input
              name="invoiceAmount"
              value={invoiceForm.invoiceAmount}
              onChange={handleInvoiceChange}
              type="number"
              min={0}
              className={`w-full p-2 border rounded mt-1 ${
                invoiceErrors.invoiceAmount
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
            />
            {invoiceErrors.invoiceAmount && (
              <p className="text-red-500 text-xs mt-1">
                {invoiceErrors.invoiceAmount}
              </p>
            )}
          </div>

          <div>
            <label className="font-medium">Payment Mode</label>
            <div className="flex flex-wrap gap-6 mt-2">
              {["cash", "credit", "upi", "debit"].map((type) => (
                <div
                  key={type}
                  className="flex items-center cursor-pointer"
                  onClick={() => setPurchaseType(type)}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      purchaseType === type
                        ? "border-yellow-500"
                        : "border-gray-400"
                    }`}
                  >
                    {purchaseType === type && (
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    )}
                  </div>
                  <span className="ml-2 capitalize">{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PRODUCT DETAILS */}
        <h2 className="text-lg font-semibold mt-10 mb-4">Product Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
          <div>
            <label>Category</label>
            <select
              name="category"
              value={productForm.category}
              onChange={handleProductChange}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.category
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
            >
              <option value="">Select Category</option>
              <option>Medicine</option>
              <option>Frames</option>
              <option>Lens</option>
            </select>
            {productErrors.category && (
              <p className="text-red-500 text-xs mt-1">
                {productErrors.category}
              </p>
            )}
          </div>

          <div>
            <label>Product Name</label>
            <select
              name="name"
              value={productForm.name}
              onChange={handleProductChange}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.name ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
            >
              <option value="">Select Product</option>
              {(productForm.category
                ? allProducts.filter(
                    (p) =>
                      (p.category || "").toLowerCase() ===
                      productForm.category.toLowerCase(),
                  )
                : allProducts
              ).map((n, idx) => (
                <option key={idx} value={n.name}>
                  {n.name}
                </option>
              ))}
            </select>
            {productErrors.name && (
              <p className="text-red-500 text-xs mt-1">{productErrors.name}</p>
            )}
          </div>

          <div>
            <label>Batch</label>
            <input
              name="batch"
              value={productForm.batch}
              onChange={handleProductChange}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.batch ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
              type="text"
            />
            {productErrors.batch && (
              <p className="text-red-500 text-xs mt-1">{productErrors.batch}</p>
            )}
          </div>

          <div>
            <label>Expiry</label>
            <input
              name="expDate"
              value={productForm.expDate}
              onChange={handleProductChange}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.expDate
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
              type="date"
            />
            {productErrors.expDate && (
              <p className="text-red-500 text-xs mt-1">
                {productErrors.expDate}
              </p>
            )}
          </div>

          <div>
            <label>Packing</label>
            <div className="flex gap-1">
              <select
                name="packing"
                value={productForm.packing}
                onChange={handleProductChange}
                disabled={productForm.packingStrip === "Unit"}
                className={`w-1/2 p-2 border rounded mt-1 ${
                  productErrors.packing
                    ? "border-red-500 ring-1 ring-red-500"
                    : ""
                }`}
              >
                {[1, 10, 15, 20, 30, 50, 100].map((val) => (
                  <option key={val} value={val}>
                    {val}
                  </option>
                ))}
                {![1, 10, 15, 20, 30, 50, 100].includes(
                  Number(productForm.packing),
                ) && (
                  <option value={productForm.packing}>
                    {productForm.packing}
                  </option>
                )}
              </select>
              <select
                name="packingStrip"
                value={productForm.packingStrip}
                onChange={handleProductChange}
                className="w-1/2 p-2 border rounded mt-1"
              >
                <option value="Strip">Strip</option>
                <option value="Box">Box</option>
                <option value="Unit">Unit</option>
              </select>
            </div>
            {productErrors.packing && (
              <p className="text-red-500 text-xs mt-1">
                {productErrors.packing}
              </p>
            )}
          </div>

          <div>
            <label>Unit Qty</label>
            <input
              name="qty"
              value={productForm.qty}
              onChange={handleProductChange}
              min={0}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.qty ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
              type="number"
            />
            {productErrors.qty && (
              <p className="text-red-500 text-xs mt-1">{productErrors.qty}</p>
            )}
          </div>

          <div>
            <label>Free Qty</label>
            <input
              name="free"
              value={productForm.free}
              onChange={handleProductChange}
              min={0}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.free ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
              type="number"
            />
            {productErrors.free && (
              <p className="text-red-500 text-xs mt-1">{productErrors.free}</p>
            )}
          </div>

          <div>
            <label>Total Qty</label>
            <input
              name="total"
              value={productForm.total}
              onChange={handleProductChange}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.total ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
              type="number"
            />
            {productErrors.total && (
              <p className="text-red-500 text-xs mt-1">{productErrors.total}</p>
            )}
          </div>

          <div>
            <label>PTR</label>
            <div className="flex gap-1">
              <input
                name="ptr"
                value={productForm.ptr}
                onChange={handleProductChange}
                min={0}
                className={`w-1/2 p-2 border rounded mt-1 ${
                  productErrors.ptr ? "border-red-500 ring-1 ring-red-500" : ""
                }`}
                type="number"
              />
              <select
                name="ptrStrip"
                value={productForm.ptrStrip}
                onChange={handleProductChange}
                className="w-1/2 p-2 border rounded mt-1"
              >
                <option value="Strip">Strip</option>
                <option value="Box">Box</option>
                <option value="Unit">Unit</option>
              </select>
            </div>
            {productErrors.ptr && (
              <p className="text-red-500 text-xs mt-1">{productErrors.ptr}</p>
            )}
          </div>

          <div>
            <label>MRP</label>
            <div className="flex gap-1">
              <input
                name="mrp"
                value={productForm.mrp}
                onChange={handleProductChange}
                min={0}
                className={`w-1/2 p-2 border rounded mt-1 ${
                  productErrors.mrp ? "border-red-500 ring-1 ring-red-500" : ""
                }`}
                type="number"
              />
              <select
                name="mrpStrip"
                value={productForm.mrpStrip}
                onChange={handleProductChange}
                className="w-1/2 p-2 border rounded mt-1"
              >
                <option value="Strip">Strip</option>
                <option value="Box">Box</option>
                <option value="Unit">Unit</option>
              </select>
            </div>
            {productErrors.mrp && (
              <p className="text-red-500 text-xs mt-1">{productErrors.mrp}</p>
            )}
          </div>

          <div>
            <label>Sale Rate</label>
            <input
              name="saleRate"
              value={productForm.saleRate}
              onChange={handleProductChange}
              min={0}
              className={`w-full p-2 border rounded mt-1 ${
                productErrors.saleRate
                  ? "border-red-500 ring-1 ring-red-500"
                  : ""
              }`}
              type="number"
            />
            {productErrors.saleRate && (
              <p className="text-red-500 text-xs mt-1">
                {productErrors.saleRate}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleProductButton}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            {editingIndex !== null
              ? "Update Product"
              : isEditingExisting
                ? "Update Product"
                : "Add Product"}
          </button>

          {/* <button
            onClick={handleRefreshProductSection}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            Refresh
          </button> */}
        </div>

        {/* Products table */}
        {products.length > 0 && (
          <div className="overflow-x-auto mt-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-md font-semibold">Added Products</h3>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium">
                  Filter by Category:
                </label>
                <select
                  value={tableCategoryFilter}
                  onChange={(e) => setTableCategoryFilter(e.target.value)}
                  className="p-1 border rounded text-sm"
                >
                  <option value="All">All Categories</option>
                  {[
                    ...new Set(products.map((p) => p.category).filter(Boolean)),
                  ].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <table className="w-full border">
              <thead className="bg-gray-900 text-white">
                <tr>
                  {[
                    "Product",
                    "Category",
                    "Qty",
                    "Free",
                    "Total",
                    "MRP",
                    "PTR",
                    "Batch",
                    "Expiry",
                    "PTR Strip",
                    "MRP Strip",
                    "Sale Rate",
                    "GST",
                    "Discount",
                    "Net Amount",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className="border p-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {products
                  .filter(
                    (p) =>
                      tableCategoryFilter === "All" ||
                      (p.category || "").toLowerCase() ===
                        tableCategoryFilter.toLowerCase(),
                  )
                  .map((p, idx) => (
                    <tr
                      key={idx}
                      className={idx % 2 === 0 ? "bg-gray-100" : "bg-white"}
                    >
                      <td className="border p-2">{p.name}</td>
                      <td className="border p-2">{p.category}</td>
                      <td className="border p-2">{p.qty}</td>
                      <td className="border p-2">{p.free}</td>
                      <td className="border p-2">{p.total}</td>
                      <td className="border p-2">{p.mrp}</td>
                      <td className="border p-2">{p.ptr}</td>
                      <td className="border p-2">{p.batch}</td>
                      <td className="border p-2">{p.expDate}</td>
                      <td className="border p-2">{p.ptrStrip}</td>
                      <td className="border p-2">{p.mrpStrip}</td>
                      <td className="border p-2">{p.saleRate}</td>
                      <td className="border p-2">{p.gst}</td>
                      <td className="border p-2">{p.discount}</td>
                      <td className="border p-2">{p.netAmount}</td>
                      <td className="border p-2 flex gap-2">
                        <button
                          title="Edit"
                          onClick={() => handleEditProduct(idx)}
                          className="p-2 rounded hover:bg-gray-200"
                        >
                          <FaEdit />
                        </button>
                        <button
                          title="Delete"
                          onClick={() => handleDeleteProduct(idx)}
                          className="p-2 rounded hover:bg-gray-200"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAX SECTION */}
        <h2 className="text-lg font-semibold mt-10 mb-4">Tax Scheme (GST)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium block mb-1">Tax Scheme</label>
            <select
              name="taxScheme"
              value={taxForm.taxScheme}
              onChange={handleTaxChange}
              className={`w-full border p-2 rounded ${
                taxErrors.taxScheme ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
            >
              <option value="">Select Scheme</option>
              <option>GST 5%</option>
              <option>GST 12%</option>
              <option>GST 18%</option>
              <option>GST 28%</option>
            </select>
            {taxErrors.taxScheme && (
              <p className="text-red-500 text-xs mt-1">{taxErrors.taxScheme}</p>
            )}
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">HSN Code</label>
            <input
              name="hsnCode"
              value={taxForm.hsnCode}
              onChange={handleTaxChange}
              type="text"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">
              PTR Discount (%)
            </label>
            <input
              name="ptrDiscount"
              value={taxForm.ptrDiscount}
              min={0}
              onChange={handleTaxChange}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <label className="text-sm font-medium text-red-600 block mb-1">
              Prev P. Rate
            </label>
            <input
              name="prevPRate"
              value={taxForm.prevPRate}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-red-600 block mb-1">
              Prev Free
            </label>
            <input
              name="prevFree"
              value={taxForm.prevFree}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-red-600 block mb-1">
              Prev MRP
            </label>
            <input
              name="prevMRP"
              value={taxForm.prevMRP}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div>
            <label className="text-sm font-medium block mb-1">Tax Amount</label>
            <input
              name="taxAmount"
              value={taxForm.taxAmount}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Tax Free</label>
            <input
              name="taxFree"
              value={taxForm.taxFree}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">
              Gross Amount
            </label>
            <input
              name="grossAmount"
              value={taxForm.grossAmount}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className="w-full border p-2 rounded"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">
              Taxable Amount
            </label>
            <input
              name="amount"
              value={taxForm.amount}
              onChange={handleTaxChange}
              min={0}
              type="number"
              className={`w-full border p-2 rounded ${
                taxErrors.taxAmount ? "border-red-500 ring-1 ring-red-500" : ""
              }`}
            />
            {taxErrors.taxAmount && (
              <p className="text-red-500 text-xs mt-1">{taxErrors.taxAmount}</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex gap-4">
          <button
            onClick={handleTaxButton}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 mb-4"
          >
            {isEditingExisting ? "Update Tax" : "Add Tax"}
          </button>

          <button
            onClick={() => {
              // Clear everything
              setSupplier("");
              setPurchaseType("cash");
              setInvoiceForm({
                invoiceNo: "",
                invoiceDate: "",
                poId: "",
                invoiceAmount: "",
              });
              setTaxForm({
                taxScheme: "GST 18%",
                hsnCode: "",
                ptrDiscount: "",
                prevPRate: "",
                prevFree: "",
                prevMRP: "",
                taxAmount: "",
                taxFree: "",
                grossAmount: "",
                amount: "",
              });
              resetProductForm();
              setProducts([]);
              setEditingIndex(null);
            }}
            className="bg-red-600 text-white px-4 py-2 rounded mb-4"
          >
            Refresh
          </button>
        </div>

        {/* TAX TABLE */}
        <div className="mt-8">
          <h3 className="text-md font-semibold mb-2">Tax Breakdown</h3>
          <table className="w-full border text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Scheme Name</th>
                <th className="border p-2">Taxable Amount</th>
                <th className="border p-2">Tax Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border p-2">{taxForm.taxScheme || "GST 12%"}</td>
                <td className="border p-2">{taxForm.grossAmount ?? "0.00"}</td>
                <td className="border p-2">{taxForm.taxAmount ?? "0.00"}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PurchaseEntry;
