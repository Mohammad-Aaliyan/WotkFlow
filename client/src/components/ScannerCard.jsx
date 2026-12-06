
import { Link } from "react-router-dom";
import {
  Utensils,
  Activity,
  Repeat,
  ClipboardList,
  Barcode,
  FileText,
  Dumbbell,
  Pill,
  Scan,
  LayoutDashboard,
  ArrowUpRight
} from "lucide-react";

const icons = {
  utensils: Utensils,
  activity: Activity,
  repeat: Repeat,
  "clipboard-list": ClipboardList,
  barcode: Barcode,
  "file-text": FileText,
  dumbbell: Dumbbell,
  pill: Pill,
  scan: Scan,
  "layout-dashboard": LayoutDashboard
};

export default function ScannerCard({ scanner }) {
  const Icon = icons[scanner.icon] || Scan;

  return (
    <Link to={`/scans/${scanner.id}`} className="scanner-card">
      <div className="scanner-card-top">
        <div className="scanner-card-icon">
          <Icon size={23} />
        </div>
        <ArrowUpRight size={19} className="scanner-card-arrow" />
      </div>

      <h3>{scanner.name}</h3>
      <p>{scanner.description}</p>

      <span className="scanner-card-status">
        {scanner.availability}
      </span>
    </Link>
  );
}
