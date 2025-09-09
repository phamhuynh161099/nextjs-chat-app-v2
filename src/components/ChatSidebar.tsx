"use client";
import React from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { Hash, Users, LogOut, Settings } from "lucide-react";
import { useCallLoto } from "@/contexts/CallLotoContext";

const ChatSidebar: React.FC = () => {
  const { rooms, currentRoom, joinRoom, onlineUsers } = useChat();
  const {
    currentRoom: lotoCurrentRoom,
    joinRoom: lotoJoinRoom,
    onlineUsers: lotoOnlineUsers,
  } = useCallLoto();
  const { user, logout } = useAuth();

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-sm font-bold">
                {user?.username?.[0]?.toUpperCase()}
              </span>
            </div>
            <div className="ml-3">
              <div className="font-medium">{user?.username}</div>
              <div className="text-xs text-gray-400">Online</div>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-2 hover:bg-gray-700 rounded-full"
            title="Đăng xuất"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Rooms */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center mb-4">
            <Hash className="h-4 w-4 mr-2" />
            <span className="font-semibold">Phòng chat</span>
          </div>

          <div className="space-y-2">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => {
                  joinRoom(room.id);
                  lotoJoinRoom("g_loto");
                }}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                  currentRoom?.id === room.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700"
                }`}
              >
                <div className="flex items-center">
                  <Hash className="h-4 w-4 mr-2" />
                  <span>{room.name}</span>
                </div>
                {room.description && (
                  <div className="text-xs text-gray-400 ml-6">
                    {room.description}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Online Users */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center mb-4">
            <Users className="h-4 w-4 mr-2" />
            <span className="font-semibold">Online ({onlineUsers.size})</span>
          </div>

          <div className="space-y-2">
            {Array.from(onlineUsers).map((userId) => (
              <div
                key={userId}
                className="flex items-center text-sm text-gray-300"
              >
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                User {userId}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
