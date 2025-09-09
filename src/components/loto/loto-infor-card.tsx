"use client";
import React, { useEffect, useRef } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { Download, File, Image, Video } from "lucide-react";
import { format } from "date-fns";
import { useCallLoto } from "@/contexts/CallLotoContext";

const LotoInforCard: React.FC = () => {
  const { user } = useAuth();
  const { sendMessage, setTyping, callLoto, matchInfor } = useCallLoto();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {}, []);
  console.log("matchInfor", matchInfor);

  return (
    <div className="flex-1 p-2 bg-gray-50">
      <div className="w-full shadow-md p-5 rounded-md">
        <div>
          <div>
            <p className="text-xl text-black/50 font-bold">Last Number</p>
          </div>
          <div className="flex flex-row flex-wrap gap-2 h-[50vh] p-2 overflow-y-auto shadow-lg rounded-md border">
            {matchInfor.history_number &&
              matchInfor.history_number.map((h_number, index) => (
                <div
                  key={index}
                  className="flex flex-row items-center justify-center p-2 rounded-full bg-gray-200/50 size-12 shadow-md"
                >
                  <p className="text-lg text-black font-bold">{h_number}</p>
                </div>
              ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xl text-black/50 font-bold">Current Number</p>
          <div className="flex flex-row items-center justify-center p-2 rounded-full bg-gray-200/50 size-20 shadow-md mx-auto">
            <p className="text-5xl text-center text-black font-bold">
              {matchInfor.current_number}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LotoInforCard;
