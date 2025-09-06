"use client";
import React, { useEffect, useRef } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { Download, File, Image, Video } from "lucide-react";
import { format } from "date-fns";

const LotoInforCard: React.FC = () => {
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {}, []);

  return (
    <div className="flex-1 p-2 bg-gray-50">
      <div className="w-full shadow-md p-5 rounded-md">
        <div>
          <div>
            <p className="text-xl text-black/50 font-bold">Last Number</p>
          </div>
          <div className="flex flex-row flex-wrap gap-2 max-h-[50vh] overflow-y-auto">
            {Array(80)
              .fill(0)
              .map((_, index) => (
                <div
                  key={index}
                  className="flex flex-row items-center justify-center p-2 rounded-full bg-gray-200/50 size-12 shadow-md"
                >
                  <p className="text-lg text-black font-bold">90</p>
                </div>
              ))}
          </div>
        </div>

        <div className="mt-5">
          <p className="text-xl text-black/50 font-bold">Current Number</p>
          <div className="flex flex-row items-center justify-center p-2 rounded-full bg-gray-200/50 size-20 shadow-md mx-auto">
            <p className="text-5xl text-center text-black font-bold">80</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LotoInforCard;
