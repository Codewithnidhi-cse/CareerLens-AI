import { useState } from "react";
import {
  UserRound, ShieldCheck, Trash2,
  Mail, AlertTriangle, X, LoaderCircle
} from "lucide-react";
import { supabase } from "./supabase";
import "./AccountSettings.css";

export default function AccountSettings({
  session, api, isAdmin
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const deleteAccount = async () => {
    if (confirmation !== "DELETE" || isAdmin || loading) return;

    setLoading(true);
    setError("");

    try {
      await api.delete("/account/delete");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete account."
      );
      setLoading(false);
      return;
    }

    try {
      const { error: logoutError } =
        await supabase.auth.signOut({ scope: "local" });

      if (logoutError) throw logoutError;

      window.location.replace("/");
    } catch {
      setError(
        "Account deleted. Local sign-out failed. Please clear this site's browser data."
      );
    }
  };

  return (
    <div className="settings-page">

      <div className="settings-hero">
        <div>
          <span>PERSONAL WORKSPACE</span>
          <h2>Account Settings</h2>
          <p>Manage your account, privacy and data.</p>
        </div>
        <ShieldCheck size={70} />
      </div>

      <div className="settings-card">
        <h3><UserRound size={22} /> Profile Information</h3>

        <div className="settings-profile">
          <div className="settings-avatar">
            {session.user.email?.[0]?.toUpperCase() || "U"}
          </div>

          <div>
            <strong>
              {session.user.user_metadata?.full_name ||
                "CareerLens User"}
            </strong>
            <p>{session.user.email}</p>
          </div>
        </div>

        <div className="settings-detail">
          <Mail size={19} />
          <div>
            <small>Email Address</small>
            <p>{session.user.email}</p>
          </div>
        </div>

        <div className="settings-detail">
          <ShieldCheck size={19} />
          <div>
            <small>Account Type</small>
            <p>{isAdmin ? "Administrator" : "Standard User"}</p>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <h3><ShieldCheck size={22} /> Privacy & Security</h3>

        <p>
          Your saved analyses are associated with
          your individual account.
        </p>

        <a className="settings-link" href="/privacy">
          View Privacy Policy
        </a>
      </div>

      <div className="settings-card settings-danger">
        <h3><AlertTriangle size={22} /> Danger Zone</h3>

        <h4>Delete Account</h4>

        <p>
          Permanently delete your account and linked
          saved analysis history. This action cannot
          be undone.
        </p>

        {isAdmin ? (
          <p className="settings-admin-note">
            Administrator account deletion is restricted.
          </p>
        ) : (
          <button
            className="settings-delete-btn"
            onClick={() => {
              setError("");
              setConfirmation("");
              setShowConfirm(true);
            }}
          >
            <Trash2 size={18} />
            Delete My Account
          </button>
        )}
      </div>

      {showConfirm && (
        <div className="settings-overlay">
          <div
            className="settings-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >

            <button
              className="settings-close"
              disabled={loading}
              onClick={() => setShowConfirm(false)}
              aria-label="Close"
            >
              <X size={22} />
            </button>

            <div className="settings-warning-icon">
              <Trash2 size={32} />
            </div>

            <h2 id="delete-title">Delete your account?</h2>

            <p>
              Your account and saved analysis history
              will be permanently removed.
            </p>

            <p>Type <strong>DELETE</strong> to confirm.</p>

            <input
              value={confirmation}
              disabled={loading}
              onChange={(e) =>
                setConfirmation(e.target.value)
              }
              placeholder="Type DELETE"
              aria-label="Type DELETE to confirm"
            />

            {error && (
              <p className="settings-error" role="alert">
                {error}
              </p>
            )}

            <div className="settings-actions">
              <button
                className="settings-cancel"
                disabled={loading}
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>

              <button
                className="settings-delete-btn"
                disabled={
                  confirmation !== "DELETE" || loading
                }
                onClick={deleteAccount}
              >
                {loading ? (
                  <LoaderCircle
                    size={18}
                    className="settings-spin"
                  />
                ) : (
                  <Trash2 size={18} />
                )}

                {loading ? "Processing..." : "Delete Account"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}