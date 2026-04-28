"use client";

import { useWallet } from "@/context/WalletContext";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  Package, 
  Users, 
  DollarSign, 
  ExternalLink, 
  ChevronDown, 
  CheckCircle,
  Trash2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { approveWorkOnChain } from "@/lib/stellar";

export default function Dashboard() {
  const { address, loading: authLoading, disconnect } = useWallet();
  const [postedBounties, setPostedBounties] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !address) {
      router.push("/");
    }
  }, [address, authLoading, router]);

  useEffect(() => {
    if (address) {
      const fetchData = async () => {
        try {
          const [bReq, sReq] = await Promise.all([
            fetch(`/api/bounties?poster=${address}`),
            fetch(`/api/submissions?hunter=${address}`)
          ]);
          const [bData, sData] = await Promise.all([
            bReq.json(),
            sReq.json()
          ]);
          const bountiesList = Array.isArray(bData) ? bData : [];
          const submissionsList = Array.isArray(sData) ? sData : [];
          setPostedBounties(bountiesList.filter((b: any) => b.creationTxHash));
          setSubmissions(submissionsList);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [address]);

  const handleDeleteBounty = async (dbId: string) => {
    if (!confirm("Are you sure you want to remove this bounty? This will hide it from the platform.")) return;
    try {
      const res = await fetch(`/api/bounties/${dbId}`, { method: "DELETE" });
      if (res.ok) {
        setPostedBounties(prev => prev.filter(b => b._id !== dbId));
      } else {
        alert("Failed to delete bounty");
      }
    } catch (e) {
      console.error(e);
      alert("Error deleting bounty");
    }
  };

  const handleApprove = async (subId: string, hunter: string, contractBountyId: string | number, onChainIndex: number, amount: string) => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      alert("Please enter a valid payout amount.");
      return;
    }

    if (contractBountyId === undefined || contractBountyId === null) {
      alert("Error: This bounty is missing its on-chain ID. It may have been created during a simulation phase. Please create a new bounty to test payouts.");
      return;
    }

    if (onChainIndex === undefined || onChainIndex === null || isNaN(Number(onChainIndex))) {
      alert("Error: This submission is missing its on-chain index.");
      return;
    }

    if (!confirm(`Are you sure you want to approve this submission? This will release the funds to ${hunter}.`)) return;

    try {
      const txResult = await approveWorkOnChain(Number(contractBountyId), Number(onChainIndex), amount);
      const res = await fetch(`/api/submissions/${subId}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ posterAddress: address })
      });

      if (res.ok) {
        alert("Payment released successfully!");
        window.location.reload();
      }
    } catch (e) {
      console.error(e);
      alert("Error approving submission: " + (e as any).message);
    }
  };

  if (authLoading || !address) return null;

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      
      {/* Left Split: Dashboard Sidebar */}
      <div className="w-full md:w-[35%] md:fixed md:h-screen p-8 md:p-12 border-r border-slate-100 bg-white flex flex-col z-10">
        
        <div className="flex items-center gap-4 mb-16 cursor-pointer group" onClick={() => router.push('/')}>
          <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-indigo-100">
            T
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">Back to Marketplace</span>
        </div>

        <div className="mt-8">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 leading-tight mb-8">
            Your <br /> Workspace.
          </h1>
          <div className="p-4 bg-brand-50 rounded-2xl border border-brand-100 mb-8 overflow-hidden">
            <p className="text-brand-600 font-mono text-[10px] break-all font-bold">
              {address}
            </p>
          </div>

          <button 
            onClick={disconnect}
            className="soft-button bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 w-full justify-center"
          >
            Disconnect Wallet
          </button>
        </div>

        <div className="mt-auto pt-8 border-t border-slate-50">
          <div className="grid grid-cols-2 gap-4">
            <StatCard title="Tasks Posted" value={postedBounties.length} icon={<Package className="text-brand-600" />} />
            <StatCard title="Submissions" value={submissions.length} icon={<Users className="text-amber-500" />} />
          </div>
        </div>

      </div>

      {/* Right Split: Dashboard Content */}
      <div className="w-full md:w-[65%] md:ml-[35%] p-6 md:p-12 bg-[#f8fafc] min-h-screen relative">
        <div className="flex justify-between items-center mb-10 sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-20 py-4">
          <h2 className="text-3xl font-bold text-slate-900">Activity</h2>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Package size={20} className="text-brand-600" />
              Tasks I Posted
            </h2>
            <div className="space-y-4">
              {postedBounties.length === 0 ? (
                <EmptyState message="No tasks posted yet." />
              ) : (
                postedBounties.map((b: any, i) => (
                  <DashboardItem 
                    key={i} 
                    title={b.title} 
                    subtitle={b.reward + " BNTY"} 
                    status={b.status} 
                    bountyId={b.contractBountyId}
                    dbId={b._id}
                    creationTxHash={b.creationTxHash}
                    isPoster={true}
                    onApprove={handleApprove}
                    onDelete={handleDeleteBounty}
                  />
                ))
              )}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Users size={20} className="text-amber-500" />
              My Submissions
            </h2>
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <EmptyState message="No submissions made yet." />
              ) : (
                submissions.map((s, i) => (
                  <DashboardItem 
                    key={i} 
                    title={s.proofText ? (s.proofText.slice(0, 30) + "...") : (s.ipfsLink?.slice(0, 30) + "...")} 
                    subtitle={"Task ID: " + s.bountyId} 
                    status={s.approved ? "Approved" : "Pending"} 
                    link={s.ipfsLink}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function StatCard({ title, value, icon }: any) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">{icon}</div>
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
      </div>
    </div>
  );
}

function DashboardItem({ title, subtitle, status, link, bountyId, dbId, isPoster, onApprove, onDelete, creationTxHash }: any) {
  const [showSubs, setShowSubs] = useState(false);
  const [subs, setSubs] = useState<any[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [payoutAmounts, setPayoutAmounts] = useState<Record<string, string>>({});


  const fetchSubs = async () => {
    if (!showSubs && isPoster && bountyId !== undefined && bountyId !== null) {
      setLoadingSubs(true);
      try {
        const res = await fetch(`/api/submissions?bountyId=${bountyId}`);
        const data = await res.json();
        setSubs(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingSubs(false);
      }
    }
    setShowSubs(!showSubs);
  };

  return (
    <div className="space-y-2">
      <div 
        onClick={fetchSubs}
        className="soft-card !p-4 flex justify-between items-center group cursor-pointer"
      >
        <div>
          <h4 className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors flex items-center gap-2">
            {title}
            {(link || isPoster) && <ExternalLink size={14} className="text-slate-300" />}
          </h4>
          <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
            status === "Approved" || status === "Active" 
              ? "bg-green-50 text-green-600" 
              : "bg-amber-50 text-amber-600"
          }`}>
            {status}
          </div>
          {isPoster && onDelete && (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(dbId); }}
              className="p-1.5 hover:bg-red-50 text-red-400 rounded-lg transition-colors"
              title="Remove Task"
            >
              <Trash2 size={16} />
            </button>
          )}
          {isPoster && (
            <ChevronDown size={18} className={`text-slate-300 transition-transform ${showSubs ? "rotate-180" : ""}`} />
          )}
        </div>
      </div>

      {showSubs && isPoster && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="pl-4 space-y-3 overflow-hidden mt-2"
        >
          {loadingSubs ? (
            <div className="text-xs text-slate-400 animate-pulse py-2">Loading submissions...</div>
          ) : subs.length === 0 ? (
            <div className="text-xs text-slate-400 italic py-2">No submissions yet.</div>
          ) : (
            subs.map((s, i) => (
               <div key={i} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold text-slate-700">{s.hunter.slice(0, 8)}...{s.hunter.slice(-8)}</p>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                      {s.proofText || "No description provided."}
                    </p>
                  </div>
                  {s.approved && (
                    <div className="text-[10px] font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-full uppercase flex items-center gap-1">
                      <CheckCircle size={12} />
                      Winner
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center mt-2">
                  <div className="flex items-center gap-4">
                    {s.ipfsLink && (
                      <a href={s.ipfsLink} target="_blank" className="text-[10px] font-bold text-brand-600 hover:underline flex items-center gap-1">
                        <ExternalLink size={10} />
                        View Attachment
                      </a>
                    )}
                  </div>
                  
                  {!s.approved && status !== "Approved" && (
                    <div className="flex items-center gap-2">
                      <input 
                        type="number"
                        placeholder="Amt"
                        value={payoutAmounts[s._id] || ""}
                        onChange={(e) => setPayoutAmounts(prev => ({ ...prev, [s._id]: e.target.value }))}
                        className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-[10px] w-20 focus:outline-none focus:border-brand-500"
                      />
                      <button 
                        onClick={() => onApprove(s._id, s.hunter, bountyId, s.onChainIndex, payoutAmounts[s._id])}
                        className="bg-brand-600 text-white text-[10px] font-bold px-4 py-2 rounded-xl hover:bg-brand-700 transition-all shadow-md shadow-indigo-100"
                      >
                        Approve & Pay
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </motion.div>
      )}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="border border-dashed border-slate-200 rounded-3xl p-12 text-center">
      <p className="text-slate-400 font-medium text-sm">{message}</p>
    </div>
  );
}
