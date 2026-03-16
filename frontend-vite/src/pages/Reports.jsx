import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import "./Reports.css";

const Reports = () => {
  const [documents, setDocuments] = useState([]);
  const [selectedContractId, setSelectedContractId] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch user's documents on mount
  // Fetch documents from backend on component mount
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          setError("Please log in to view your documents.");
          setDocumentsLoading(false);
          return;
        }

        const response = await fetch("http://localhost:5000/auth/my_document", {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          },
        });
        
        const data = await response.json();
        if (response.ok && data.documents) {
          setDocuments(data.documents);
        } else if (response.status === 401 || response.status === 422) {
          setError("Authentication failed. Please log in again.");
        } else {
          setError("Failed to fetch documents.");
        }
      } catch (error) {
        console.error("Error fetching documents:", error);
        setError("Network error while fetching documents.");
      } finally {
        setDocumentsLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  // Generate summary when contract is selected
  useEffect(() => {
    const generateSummary = async () => {
      if (!selectedContractId) return;

      try {
        setLoading(true);
        setError("");
        setSummary("");

        const token = localStorage.getItem("access_token");
        const res = await fetch("http://localhost:5000/auth/generate_ai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ contract_id: selectedContractId }),
        });

        const data = await res.json();

        if (res.ok) {
          setSummary(data.summary || "No summary found.");
        } else {
          setError(data.error || "Failed to generate summary.");
        }
      } catch (err) {
        setError("Server error while generating summary.");
      } finally {
        setLoading(false);
      }
    };

    generateSummary();
  }, [selectedContractId]);

  const handleDocumentChange = (e) => {
    setSelectedContractId(e.target.value);
    setSummary("");
    setError("");
  };

  const handleDownloadFull = () => {
    const blob = new Blob([summary], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Full_Contract_Report.txt";
    link.click();
  };

  const handleDownloadSummary = () => {
    const shortSummary = summary.split("\n").slice(0, 35).join("\n");
    const blob = new Blob([shortSummary], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Contract_Summary_Report.txt";
    link.click();
  };

  const handleExport = () => {
    alert("Export feature coming soon (PDF/Word Export).");
  };

  // Function to extract section content from summary text
  const getSection = (title) => {
    const lines = summary.split("\n");
    const startIndex = lines.findIndex((line) =>
      line.toLowerCase().includes(title.toLowerCase())
    );

    if (startIndex === -1) return "Not Available";

    let content = [];
    for (let i = startIndex + 1; i < lines.length; i++) {
      if (
        lines[i].match(/^\d+\./) || // another numbered heading
        lines[i].match(/^[A-Z]+\)/) || // A) B) headings
        lines[i].toLowerCase().includes("document overview") ||
        lines[i].toLowerCase().includes("risk analysis") ||
        lines[i].toLowerCase().includes("red flags") ||
        lines[i].toLowerCase().includes("final recommendation") ||
        lines[i].toLowerCase().includes("simple summary")
      ) {
        break;
      }
      content.push(lines[i]);
    }

    return content.join("\n").trim() || "Not Available";
  };

  return (
    <div className="reports-page">
      <Navbar />
      <br />
      <main className="reports-main">
        <h1>AI Contract Report</h1>

        <div className="reports-content">
          {/* Document Selection */}
          <div className="document-select-container">
            <label htmlFor="document-select">Select a Contract:</label>
            {documentsLoading ? (
              <p>Loading documents...</p>
            ) : documents.length === 0 ? (
              <p>No documents found. Please upload a contract first.</p>
            ) : (
              <select
                id="document-select"
                value={selectedContractId}
                onChange={handleDocumentChange}
                className="document-select"
              >
                <option value="">-- Select a document --</option>
                {documents.map((doc) => (
                  <option key={doc.contract_id} value={doc.contract_id}>
                    {doc.contract_name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="report-box">
              <p className="report-loading">
                Generating Report... Please wait ⏳
              </p>
            </div>
          ) : (
            summary && (
              <>
                {/* Overview Section */}
                <div className="report-section">
                  <h2>📌 Document Overview</h2>
                  <pre className="report-text">
                    {getSection("DOCUMENT OVERVIEW")}
                  </pre>
                </div>

                {/* Clause Summary */}
                <div className="report-section">
                  <h2>📑 Important Clauses Summary</h2>
                  <pre className="report-text">
                    {getSection("IMPORTANT CLAUSES SUMMARY")}
                  </pre>
                </div>

                {/* Key Clauses */}
                <div className="report-section">
                  <h2>⚖️ Key Clause Extraction</h2>
                  <pre className="report-text">
                    {getSection("KEY CLAUSE EXTRACTION")}
                  </pre>
                </div>

                {/* Risk Analysis */}
                <div className="report-section">
                  <h2>🚨 Risk Analysis</h2>
                  <pre className="report-text">{getSection("RISK ANALYSIS")}</pre>
                </div>

                {/* Red Flags */}
                <div className="report-section">
                  <h2>❌ Red Flags</h2>
                  <pre className="report-text">{getSection("RED FLAGS")}</pre>
                </div>

                {/* Recommendation */}
                <div className="report-section">
                  <h2>✅ Final Recommendation</h2>
                  <pre className="report-text">
                    {getSection("FINAL RECOMMENDATION")}
                  </pre>
                </div>

                {/* Simple Summary */}
                <div className="report-section">
                  <h2>🧾 Simple Summary (Easy English)</h2>
                  <pre className="report-text">{getSection("SIMPLE SUMMARY")}</pre>
                </div>

                {/* Full Report (Optional Expand) */}
                <div className="report-section">
                  <h2>📄 Full Report Output</h2>
                  <pre className="report-text">{summary}</pre>
                </div>
              </>
            )
          )}
        </div>

        {summary && (
          <>
            <button className="report-btn" onClick={handleDownloadFull}>
              Download Full Report
            </button>

            <button className="report-btn" onClick={handleDownloadSummary}>
              Download Summary
            </button>

            <button className="report-btn" onClick={handleExport}>
              Export Report
            </button>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Reports;
