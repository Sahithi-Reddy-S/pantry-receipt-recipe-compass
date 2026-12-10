import { Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Check,
  CircleHelp,
  Leaf,
  Refrigerator,
  RotateCcw,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Toaster, toast } from "sonner";

import { useFridge } from "@/components/fridge-provider";
import { PageNavigation, pageSteps } from "@/components/page-navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function AppShell() {
  const { geminiKey, setGeminiKey, resetDemo } = useFridge();
  const [modal, setModal] = useState<"settings" | "reset" | null>(null);
  const [keyDraft, setKeyDraft] = useState("");

  return (
    <div className="app-frame">
      <Toaster position="bottom-right" richColors />
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="FridgeMate home">
            <span className="brand-icon">
              <Refrigerator size={24} strokeWidth={1.7} />
            </span>
            <span>
              <span className="brand-name">
                Fridge<span>Mate</span>
                <Leaf className="brand-leaf" size={12} />
              </span>
              <span className="brand-sub">Make every grocery count.</span>
            </span>
          </Link>

          <nav className="main-nav" aria-label="Main navigation">
            {pageSteps.slice(1).map((item) => (
              <Link
                key={item.path}
                to={item.path}
                activeOptions={{ exact: true }}
                activeProps={{ className: "active" }}
              >
                {item.shortLabel}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <span className="device-note">
              <ShieldCheck size={14} /> Saved on this device
            </span>
            <Button
              variant="ghost"
              size="sm"
              className="reset-button"
              title="Reset demo data"
              aria-label="Reset demo data"
              onClick={() => setModal("reset")}
            >
              <RotateCcw size={15} />
              <span className="reset-label">Reset</span>
            </Button>
            <Button
              variant="outline"
              size="icon"
              title="Kitchen settings"
              aria-label="Kitchen settings"
              onClick={() => {
                setKeyDraft(geminiKey);
                setModal("settings");
              }}
            >
              <Settings size={17} />
            </Button>
          </div>
        </div>
      </header>

      <Outlet />

      <div className="page-shell pagination-wrap">
        <PageNavigation />
      </div>

      <footer className="site-footer">
        <div className="page-shell footer-inner">
          <Link to="/" className="footer-brand">
            <Refrigerator size={17} /> FridgeMate
          </Link>
          <p>Less waste. More taste. A little better every day.</p>
          <span>
            <Leaf size={13} /> Made for everyday Indian kitchens
          </span>
        </div>
      </footer>

      <Dialog open={modal !== null} onOpenChange={(open) => !open && setModal(null)}>
        <DialogContent className="modal-content">
          {modal === "settings" && (
            <>
              <DialogHeader>
                <DialogTitle>Kitchen settings</DialogTitle>
                <DialogDescription>
                  Built-in recipes are always available. Connect Gemini for extra inspiration.
                </DialogDescription>
              </DialogHeader>
              <form
                className="modal-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setGeminiKey(keyDraft.trim());
                  setModal(null);
                  toast.success(
                    keyDraft.trim()
                      ? "Gemini key saved for this session"
                      : "Using FridgeMate’s built-in recipes",
                  );
                }}
              >
                <label>
                  Gemini API key
                  <Input
                    type="password"
                    autoComplete="off"
                    value={keyDraft}
                    onChange={(event) => setKeyDraft(event.target.value)}
                    placeholder="Enter your Gemini API key"
                  />
                </label>
                <p className="modal-message">
                  <ShieldCheck className="inline-icon" size={14} /> Your key stays in memory for
                  this session and is never saved to device storage. Only ingredient names are sent
                  when you request recipes. Provider charges may apply.
                </p>
                <Button type="submit">
                  <Check /> Save settings
                </Button>
                {geminiKey && (
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      setGeminiKey("");
                      setKeyDraft("");
                      toast.success("Gemini disconnected");
                    }}
                  >
                    Disconnect Gemini
                  </Button>
                )}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="settings-link"
                >
                  <CircleHelp size={14} /> Get a key from Google AI Studio <ArrowRight size={13} />
                </a>
              </form>
            </>
          )}
          {modal === "reset" && (
            <>
              <DialogHeader>
                <DialogTitle>Reset your demo fridge?</DialogTitle>
                <DialogDescription>
                  This replaces your groceries with five sample items and resets money saved and
                  wasted to ₹0.
                </DialogDescription>
              </DialogHeader>
              <div className="dialog-actions">
                <Button variant="outline" onClick={() => setModal(null)}>
                  Keep my fridge
                </Button>
                <Button
                  onClick={() => {
                    resetDemo();
                    setModal(null);
                  }}
                >
                  <RotateCcw /> Reset demo data
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
