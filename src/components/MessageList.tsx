"use client";
import React, { useEffect, useRef } from "react";
import { useChat } from "@/contexts/ChatContext";
import { useAuth } from "@/contexts/AuthContext";
import { Download, File, Image, Video } from "lucide-react";
import { format } from "date-fns";

const MessageList: React.FC = () => {
  const { messages, typingUsers } = useChat();
  const { user } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mesageListRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleScroll = () => {
      if (!mesageListRef.current) {
        return;
      }

      const { scrollTop, scrollHeight, clientHeight } = mesageListRef.current;

      if (scrollTop === 200) {
        console.log("Nên gọi api");
      }

      if (Math.round(scrollTop + clientHeight) >= scrollHeight) {
      }
    };
    const divElement = mesageListRef.current;
    if (divElement) {
      divElement.addEventListener("scroll", handleScroll);
    }

    return () => {
      divElement?.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif"].includes(ext || "")) {
      return <Image className="h-4 w-4" />;
    }
    if (["mp4", "mov", "avi"].includes(ext || "")) {
      return <Video className="h-4 w-4" />;
    }
    return <File className="h-4 w-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const renderMessage = (message: any) => {
    const isOwn = message.sender.id === user?.id;

    return (
      <div
        key={message.id}
        className={`mb-4 flex ${isOwn ? "justify-end" : "justify-start"}`}
      >
        <div
          className={`max-w-xs lg:max-w-md ${isOwn ? "order-1" : "order-2"}`}
        >
          {!isOwn && (
            <div className="text-sm text-gray-600 mb-1">
              {message.sender.username}
            </div>
          )}

          <div
            className={`px-4 py-2 rounded-lg ${
              isOwn ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"
            }`}
          >
            {message.type === "text" && (
              <div className="">
                <p className="text-wrap break-words">{message.content}</p>
              </div>
            )}

            {message.type === "image" && (
              <div>
                <img
                  src={`http://localhost:8000${message.fileUrl}`}
                  alt={message.fileName}
                  className="max-w-full h-auto rounded-md mb-2"
                />
                <div className="text-sm opacity-75">{message.fileName}</div>
              </div>
            )}

            {message.type === "file" && (
              <div className="flex items-center space-x-2">
                {getFileIcon(message.fileName)}
                <div className="flex-1">
                  <div className="font-medium">{message.fileName}</div>
                  <div className="text-xs opacity-75">
                    {formatFileSize(message.fileSize)}
                  </div>
                </div>
                <a
                  href={`http://localhost:8000${message.fileUrl}`}
                  download={message.fileName}
                  className="p-2 hover:bg-gray-300 rounded-full"
                >
                  <Download className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>

          <div
            className={`text-xs text-gray-500 mt-1 ${
              isOwn ? "text-right" : "text-left"
            }`}
          >
            {format(new Date(message.createdAt), "HH:mm")}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div ref={mesageListRef} className="flex-1 overflow-y-auto p-4 bg-gray-50">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          Chưa có tin nhắn nào. Hãy bắt đầu cuộc trò chuyện!
        </div>
      ) : (
        <div>
          {messages.map(renderMessage)}

          {/* Typing indicators */}
          {typingUsers.size > 0 && (
            <div className="mb-4 flex justify-start">
              <div className="max-w-xs lg:max-w-md">
                <div className="text-sm text-gray-600 mb-1">
                  {Array.from(typingUsers.values()).join(", ")} đang nhập...
                </div>
                <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
