import { useEffect, useState } from "react";
import {
  Users, Activity, FileText, BarChart3
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer
} from "recharts";
import "./AdminDashboard.css";

export default function AdminDashboard({ api }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/analytics")
      .then(res => setData(res.data))
      .catch(err => {
        setError(
          err.response?.data?.detail ||
          "Unable to load analytics"
        );
      });
  }, [api]);

  if (error) return <p>{error}</p>;
  if (!data) return <p>Loading analytics...</p>;

  const stats = [
    {
      label: "Total Users",
      value: data.total_users,
      Icon: Users
    },
    {
      label: "Active Users Today",
      value: data.active_users_today,
      Icon: Activity
    },
    {
      label: "Total Analyses",
      value: data.total_analyses,
      Icon: FileText
    },
    {
      label: "Analyses Today",
      value: data.analyses_today,
      Icon: BarChart3
    }
  ];

  return (
    <div className="admin-page">
      <h1>Admin Analytics</h1>
      <p>Monitor CareerLens AI platform usage.</p>

      <div className="admin-grid">
        {stats.map(({ label, value, Icon }) => (
          <div className="admin-stat" key={label}>
            <div className="admin-icon">
              <Icon size={24} />
            </div>
            <p>{label}</p>
            <h2>{value ?? 0}</h2>
          </div>
        ))}
      </div>

      <div className="admin-chart">
        <h2>Weekly Analysis Activity</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.weekly_activity || []}>
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar
              dataKey="count"
              fill="#635bdf"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="admin-note">
        Active users are users who saved an analysis
        today. Statistics do not expose private
        resume details.
      </p>
    </div>
  );
}