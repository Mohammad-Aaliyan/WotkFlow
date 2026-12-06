
import { useEffect, useState } from "react";
import { Scan, Clock3, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import ScannerCard from "../components/ScannerCard";
import {
  scannerTypes,
  getScanHistory
} from "../services/scannerService";

export default function ScanCenter() {
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScans = async () => {
      try {
        const scans = await getScanHistory();
        setRecentScans(scans.slice(0, 4));
      } catch (error) {
        console.error("Could not load scan history:", error);
      } finally {
        setLoading(false);
      }
    };

    loadScans();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short"
    });

  return (
    <div className="page-container scan-center-page">
      <section className="scan-center-hero">
        <div className="scan-center-hero-content">
          <span className="scan-eyebrow">
            <Sparkles size={15} /> WOTKFLOW INTELLIGENCE
          </span>

          <h1>Your Scan Center</h1>

          <p>
            Use your camera and images to explore nutrition,
            movement, workouts and fitness equipment.
          </p>

          <div className="scan-hero-actions">
            <a href="#available-scanners" className="scan-primary-button">
              Explore scanners <ArrowRight size={17} />
            </a>

            <Link to="/scan-history" className="scan-secondary-button">
              <Clock3 size={17} /> Scan history
            </Link>
          </div>
        </div>

        <div className="scan-hero-art">
          <div className="scan-art-ring scan-art-ring-one" />
          <div className="scan-art-ring scan-art-ring-two" />
          <div className="scan-art-center">
            <Scan size={55} strokeWidth={1.4} />
          </div>
          <span className="scan-art-dot scan-art-dot-one" />
          <span className="scan-art-dot scan-art-dot-two" />
        </div>
      </section>

      <section className="scan-section-heading" id="available-scanners">
        <div>
          <span className="scan-eyebrow">TOOLS AND ANALYSIS</span>
          <h2>Choose a scanner</h2>
          <p>Each scanner has its own processing and results screen.</p>
        </div>
        <span className="scan-count">{scannerTypes.length} scanners</span>
      </section>

      <div className="scanner-grid">
        {scannerTypes.map((scanner) => (
          <ScannerCard key={scanner.id} scanner={scanner} />
        ))}
      </div>

      <section className="scan-history-preview">
        <div className="scan-section-heading">
          <div>
            <span className="scan-eyebrow">YOUR ACTIVITY</span>
            <h2>Recent scans</h2>
          </div>

          <Link to="/scan-history" className="scan-view-all">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="scan-empty-state">Loading scan history...</div>
        ) : recentScans.length === 0 ? (
          <div className="scan-empty-state">
            <div className="scan-empty-icon">
              <Scan size={25} />
            </div>
            <h3>No scans yet</h3>
            <p>Your completed scans will appear here.</p>
          </div>
        ) : (
          <div className="recent-scan-list">
            {recentScans.map((scan) => (
              <div className="recent-scan-item" key={scan._id}>
                <div className="recent-scan-icon">
                  <Scan size={20} />
                </div>

                <div className="recent-scan-info">
                  <strong>{scan.title}</strong>
                  <span>
                    {scan.scannerType.replaceAll("-", " ")} ·{" "}
                    {formatDate(scan.createdAt)}
                  </span>
                </div>

                <span className={`scan-status scan-status-${scan.status}`}>
                  {scan.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
