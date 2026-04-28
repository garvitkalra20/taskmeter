"use client";

import { Clock, Coins, ChevronRight, Tag } from "lucide-react";

interface BountyProps {
  title: string;
  reward: string;
  deadline: string;
  poster: string;
  status: string;
  category?: string;
}

export default function BountyCard({ title, reward, deadline, poster, status, category }: BountyProps) {
  const isApproved = status === "Approved";

  return (
    <div className="soft-card p-6 flex flex-col justify-between h-full bg-white group hover:border-brand-500">
      <div className="flex justify-between items-start mb-4">
        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
          isApproved 
            ? "bg-green-50 text-green-600 border border-green-100" 
            : "bg-brand-50 text-brand-600 border border-brand-100"
        }`}>
          {status}
        </div>
        {category && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 text-slate-500 rounded-full text-[10px] font-bold uppercase tracking-wider border border-slate-100">
            <Tag size={10} />
            {category}
          </div>
        )}
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-bold text-slate-900 leading-snug group-hover:text-brand-600 transition-colors">
          {title}
        </h3>
        <p className="text-xs text-slate-400 mt-2 font-medium">
          Posted by {poster.slice(0, 6)}...{poster.slice(-4)}
        </p>
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
        <div className="flex flex-col">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Reward</span>
          <div className="flex items-center gap-1.5">
            <Coins size={14} className="text-amber-500" />
            <span className="font-bold text-slate-900">{reward} BNTY</span>
          </div>
        </div>

        <div className="flex flex-col items-end text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Deadline</span>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-slate-400" />
            <span className="font-semibold text-slate-600 text-xs">{deadline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

