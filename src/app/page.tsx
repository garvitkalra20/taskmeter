"use client";

import BountyCard from "@/components/BountyCard";
import BountyModal from "@/components/BountyModal";
import SubmissionModal from "@/components/SubmissionModal";
import { Plus, TerminalSquare, Wallet, LayoutDashboard } from "lucide-react";
import { useState, useEffect } from "react";
import { useWallet } from "@/context/WalletContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [selectedBounty, setSelectedBounty] = useState<any>(null);
  const [bounties, setBounties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { address, connect } = useWallet();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/bounties")
      .then((res) => res.json())
      .then((data) => {
        const bountiesList = Array.isArray(data) ? data : [];
        const liveBounties = bountiesList.filter((b: any) => b.creationTxHash);
        setBounties(liveBounties);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <main className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc]">
      <BountyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <SubmissionModal 
        isOpen={isSubModalOpen} 
        onClose={() => setIsSubModalOpen(false)} 
        bountyId={selectedBounty?.contractBountyId}
        bountyTitle={selectedBounty?.title}
      />

      {/* Left Split: Fixed Hero / Nav */}
      <div className="w-full md:w-[40%] md:fixed md:h-screen p-8 md:p-12 bg-white flex flex-col justify-between z-10 border-r border-gray-100">
        <div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-brand-600 rounded-xl flex items-center justify-center font-bold text-white text-2xl shadow-lg shadow-indigo-200">
                T
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-900">TaskMeter</span>
            </div>
            
            {address ? (
              <button 
                onClick={() => router.push('/dashboard')}
                className="soft-button bg-slate-50 text-slate-900 border border-slate-200 hover:bg-slate-100"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>
            ) : (
              <button 
                onClick={connect}
                className="soft-button bg-brand-600 text-white shadow-lg shadow-indigo-200 hover:bg-brand-700"
              >
                <Wallet size={18} />
                Connect
              </button>
            )}
          </div>
          <div className="mt-20 md:mt-32">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-8">
              Do Work. <br /> 
              <span className="premium-gradient-text">Earn BNTY.</span>
            </h1>
            <p className="text-slate-500 text-lg md:text-xl mb-12 max-w-md leading-relaxed">
              The decentralized marketplace for everything from social tasks to creative design. Get paid instantly on Stellar.
            </p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="soft-button bg-brand-600 text-white px-8 py-4 w-full text-xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-100 hover:bg-brand-700 group"
            >
              <span>Post a Task</span>
              <Plus className="group-hover:rotate-90 transition-transform" size={24} />
            </button>
          </div>
        </div>
        
        <div className="font-medium text-xs text-slate-400 uppercase tracking-widest mt-12 md:mt-0 flex justify-between items-center pt-8 border-t border-slate-50">
          <span>Stellar Soroban</span>
          <span className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Network Live
          </span>
        </div>
      </div>

      {/* Right Split: Scrollable Feed */}
      <div className="w-full md:w-[60%] md:ml-[40%] p-6 md:p-12 bg-[#f8fafc] min-h-screen relative">
        <div className="flex justify-between items-center mb-10 sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md z-20 py-4">
          <h2 className="text-3xl font-bold text-slate-900">Explore Tasks</h2>
          <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-full shadow-sm">
            <div className="w-2 h-2 bg-brand-500 rounded-full" />
            <span className="font-semibold text-slate-600 text-sm">{bounties.length} Active</span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 bg-white rounded-3xl border border-slate-100 animate-pulse" />
            ))
          ) : bounties.length === 0 ? (
            <div className="col-span-full border-2 border-dashed border-slate-200 rounded-3xl p-20 text-center text-slate-400 font-medium">
              No tasks found. Be the first to post one!
            </div>
          ) : (
            bounties.map((bounty, i) => (
              <div 
                key={i} 
                onClick={() => {
                  if (bounty.status === "Approved") {
                    alert("This task has been completed.");
                    return;
                  }
                  setSelectedBounty(bounty);
                  setIsSubModalOpen(true);
                }}
                className="w-full"
              >
                <BountyCard {...bounty} />
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );

}
