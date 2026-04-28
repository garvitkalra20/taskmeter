import { useWallet } from "@/context/WalletContext";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { submitWorkOnChain, createTrustline } from "@/lib/stellar";

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  bountyId: string;
  bountyTitle: string;
}

export default function SubmissionModal({ isOpen, onClose, bountyId, bountyTitle }: SubmissionModalProps) {
  const { address, connect } = useWallet();
  const [loading, setLoading] = useState(false);
  const [ipfsLink, setIpfsLink] = useState("");
  const [proofText, setProofText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      await createTrustline();
      await submitWorkOnChain(Number(bountyId), ipfsLink || "text-only");
      
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bountyId,
          hunter: address, 
          ipfsLink,
          proofText,
        })
      });

      if (res.ok) {
        onClose();
        alert("Work submitted successfully!");
      }
    } catch (err: any) {
      setError(err.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
          />
          <motion.div 
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-[40px] p-8 pb-12 z-[101] max-w-2xl mx-auto border-t border-slate-100 shadow-2xl"
          >
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">Complete Task</h2>
                <p className="text-slate-500 text-sm mt-1">Submit proof for: {bountyTitle}</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 relative">
              {!address && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 rounded-2xl flex flex-col items-center justify-center text-center p-6">
                  <ShieldAlert size={48} className="text-amber-500 mb-4" />
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Connect Your Wallet</h3>
                  <p className="text-sm text-slate-500 mb-6">You must be signed in with Freighter to submit work.</p>
                  <button 
                    type="button"
                    onClick={connect}
                    className="soft-button bg-brand-600 text-white"
                  >
                    Connect Now
                  </button>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Proof of Work (Text/Links)</label>
                <textarea 
                  rows={4}
                  required
                  value={proofText}
                  onChange={(e) => setProofText(e.target.value)}
                  placeholder="Explain what you did or paste links to your work (Tweets, Github, etc.)"
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-brand-500 transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-widest pl-1">Attachment Link (Optional)</label>
                <input 
                  value={ipfsLink}
                  onChange={(e) => setIpfsLink(e.target.value)}
                  placeholder="ipfs://... or https://..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:outline-none focus:border-brand-500 transition-all"
                />
              </div>

              <div className="p-4 bg-brand-50 border border-brand-100 rounded-2xl">
                <p className="text-xs text-brand-600 leading-relaxed font-medium">
                  Tip: Provide as much detail as possible to help the Poster verify your work quickly.
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-500 text-xs font-mono break-all">
                  {error}
                </div>
              )}

              <button 
                disabled={loading}
                className="w-full py-5 bg-brand-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all transform active:scale-95 disabled:opacity-50 shadow-xl shadow-indigo-100"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <CheckCircle size={20} />
                    Submit to Blockchain
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

