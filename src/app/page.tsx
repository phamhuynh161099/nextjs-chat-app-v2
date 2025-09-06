"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useChat } from "@/contexts/ChatContext";
import Login from "@/components/Login";
import ChatSidebar from "@/components/ChatSidebar";
import MessageList from "@/components/MessageList";
import MessageInput from "@/components/MessageInput";
import { Hash } from "lucide-react";
import LotoInforCard from "@/components/loto/loto-infor-card";
import LotoOperator from "@/components/loto/loto-operator";

export default function Home() {
  const { user, loading } = useAuth();
  const { currentRoom } = useChat();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="h-screen flex bg-gray-100">
      <ChatSidebar />

      <div className="flex-1 flex flex-col m-2 rounded-md">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-300 p-4">
          {currentRoom ? (
            <div className="flex items-center">
              <Hash className="h-5 w-5 text-gray-500 mr-2" />
              <h1 className="text-xl font-semibold">{currentRoom.name}</h1>
              {currentRoom.description && (
                <span className="ml-3 text-gray-500">
                  - {currentRoom.description}
                </span>
              )}
            </div>
          ) : (
            <h1 className="text-xl font-semibold text-gray-500">
              Chọn một phòng chat
            </h1>
          )}
        </div>

        {/* Messages */}
        <MessageList />

        {/* Message Input */}
        <MessageInput />
      </div>

      <div className="flex-1 flex flex-col m-2 rounded-md">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-300 p-4">
          <div className="flex items-center">
            <Hash className="h-5 w-5 text-gray-500 mr-2" />
            <h1 className="text-black text-xl font-semibold">Loto Area</h1>
          </div>
        </div>

        {/* Khung hiển thị số */}
        <LotoInforCard />

        {/* Thanh điều hướng */}
        <LotoOperator />
      </div>
    </div>
  );
}
