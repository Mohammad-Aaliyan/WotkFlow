
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Trash2,
  Download,
  RefreshCw,
  History,
  ScanLine,
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileSearch,
  X
} from "lucide-react";
import {
  clearScanHistory,
  deleteScan,
  getScanHistory,
  scannerTypes
} from "../services/scannerService";

const ScanHistory = () => {
  const [scans, setScans] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const loadScans = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getScanHistory();
      setScans(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load scan history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadScans();
  }, []);

  const filteredScans = useMemo(() => {
    return scans.filter((scan) => {
      const matchesType =
        typeFilter === "all" || scan.scannerType === typeFilter;

      const matchesStatus =
        statusFilter === "all" || scan.status === statusFilter;

      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        String(scan.title || "").toLowerCase().includes(query) ||
        String(scan.scannerType || "").toLowerCase().includes(query) ||
        String(scan.imageName || "").toLowerCase().includes(query);

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [scans, search, typeFilter, statusFilter]);

  const getScannerName = (type) => {
    return scannerTypes.find((item) => item.id === type)?.name ||
      type?.replaceAll("-", " ") ||
      "Scan";
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const removeScan = async (id) => {
    setDeletingId(id);
    setError("");

    try {
      await deleteScan(id);
      setScans((current) =>
        current.filter((scan) => scan._id !== id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete this scan."
      );
    } finally {
      setDeletingId("");
    }
  };

  const removeAllScans = async () => {
    setError("");

    try {
      await clearScanHistory();
      setScans([]);
      setConfirmClear(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not clear scan history."
      );
    }
  };

  const exportCsv = () => {
    const headers = [
      "Title",
      "Scanner Type",
      "Status",
      "Source",
      "Image",
      "Created At",
      "Result"
    ];

    const escapeCsv = (value) => {
      const text = typeof value === "string"
        ? value
        : JSON.stringify(value ?? "");

      return `"${String(text).replace(/"/g, '""')}"`;
    };

    const rows = filteredScans.map((scan) => [
      scan.title,
      getScannerName(scan.scannerType),
      scan.status,
      scan.source,
      scan.imageName,
      scan.createdAt,
      scan.result
    ]);

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(","))
    ].join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `wotkflow-scan-history-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status) => {
    if (status === "completed") return <CheckCircle2 size={15} />;
    if (status === "failed") return <AlertCircle size={15} />;
    return <Clock3 size={15} />;
  };

  return (
    <div className="scan-history-page">
      <header className="scan-history-heading">
        <div>
          <span className="scanner-eyebrow">YOUR SCAN CENTER</span>
          <h1>Scan History</h1>
          <p>Review and manage your previous scans.</p>
        </div>

        <div className="scan-history-heading-icon">
          <History size={27} />
        </div>
      </header>

      <div className="scan-history-summary">
        <div>
          <span>Total scans</span>
          <strong>{scans.length}</strong>
        </div>
        <div>
          <span>Completed</span>
          <strong>
            {scans.filter((scan) => scan.status === "completed").length}
          </strong>
        </div>
        <div>
          <span>Needs review</span>
          <strong>
            {scans.filter((scan) => scan.status === "needs-review").length}
          </strong>
        </div>
        <div>
          <span>Failed</span>
          <strong>
            {scans.filter((scan) => scan.status === "failed").length}
          </strong>
        </div>
      </div>

      <section className="scan-history-panel">
        <div className="scan-history-toolbar">
          <div className="scan-history-search">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search scan history..."
            />
            {search && (
              <button onClick={() => setSearch("")}>
                <X size={16} />
              </button>
            )}
          </div>

          <div className="scan-history-actions">
            <button
              className="history-action-button"
              onClick={loadScans}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              className="history-action-button"
              onClick={exportCsv}
              disabled={filteredScans.length === 0}
            >
              <Download size={16} />
              Export CSV
            </button>

            <button
              className="history-delete-button"
              onClick={() => setConfirmClear(true)}
              disabled={scans.length === 0}
            >
              <Trash2 size={16} />
              Clear all
            </button>
          </div>
        </div>

        <div className="scan-history-filters">
          <label>
            Scanner
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">All scanners</option>
              {scannerTypes.map((type) => (
                <option value={type.id} key={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="completed">Completed</option>
              <option value="needs-review">Needs review</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
            </select>
          </label>

          <span className="scan-history-count">
            {filteredScans.length} result(s)
          </span>
        </div>

        {error && (
          <div className="scanner-alert scanner-alert-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="history-empty">
            <RefreshCw className="spin" size={30} />
            <strong>Loading scan history...</strong>
          </div>
        ) : filteredScans.length === 0 ? (
          <div className="history-empty">
            <FileSearch size={42} />
            <strong>
              {scans.length === 0
                ? "No scans yet"
                : "No matching scans"}
            </strong>
            <span>
              {scans.length === 0
                ? "Your saved scanner results will appear here."
                : "Try changing your search or filters."}
            </span>
          </div>
        ) : (
          <div className="scan-history-list">
            {filteredScans.map((scan) => (
              <article className="scan-history-item" key={scan._id}>
                <div className="history-item-icon">
                  <ScanLine size={22} />
                </div>

                <div className="history-item-content">
                  <div className="history-item-title">
                    <h3>{scan.title || "Untitled scan"}</h3>
                    <span className={`history-status status-${scan.status}`}>
                      {getStatusIcon(scan.status)}
                      {scan.status?.replace("-", " ") || "unknown"}
                    </span>
                  </div>

                  <div className="history-item-meta">
                    <span>{getScannerName(scan.scannerType)}</span>
                    <span>{formatDate(scan.createdAt)}</span>
                    <span>{scan.source || "Unknown source"}</span>
                  </div>

                  {scan.imageName && (
                    <p className="history-image-name">
                      {scan.imageName}
                    </p>
                  )}
                </div>

                <button
                  className="history-item-delete"
                  onClick={() => removeScan(scan._id)}
                  disabled={deletingId === scan._id}
                  title="Delete scan"
                >
                  {deletingId === scan._id ? (
                    <RefreshCw className="spin" size={17} />
                  ) : (
                    <Trash2 size={17} />
                  )}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {confirmClear && (
        <div className="history-modal-backdrop">
          <div className="history-confirm-modal">
            <div className="history-confirm-icon">
              <Trash2 size={23} />
            </div>

            <h2>Clear scan history?</h2>
            <p>
              This permanently deletes all your saved scan records.
              This action cannot be undone.
            </p>

            <div>
              <button
                className="history-cancel-button"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </button>
              <button
                className="history-delete-button"
                onClick={removeAllScans}
              >
                Delete all scans
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScanHistory;
