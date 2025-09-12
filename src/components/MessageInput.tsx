"use client";
import React, { useState, useRef, useCallback } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Send, Paperclip, X, Image, File } from "lucide-react";
import toast from "react-hot-toast";

const MessageInput: React.FC = () => {
  const { currentRoom, sendMessage, setTyping, uploadFile } = useChat();
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleTyping = useCallback(() => {
    if (!isTyping) {
      setIsTyping(true);
      setTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      setTyping(false);
    }, 1000);
  }, [isTyping, setTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentRoom) {
      toast.error("Vui lòng chọn phòng chat");
      return;
    }

    if (uploadingFile) {
      try {
        const fileData = await uploadFile(uploadingFile);
        const fileType = uploadingFile.type.startsWith("image/")
          ? "image"
          : "file";

        sendMessage(message || uploadingFile.name, fileType, {
          fileName: fileData.fileName,
          fileUrl: fileData.fileUrl,
          fileSize: fileData.fileSize,
        });

        setUploadingFile(null);
      } catch (error) {
        return;
      }
    } else if (message.trim()) {
      sendMessage(message.trim());
    }

    setMessage("");
    setIsTyping(false);
    setTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    handleTyping();
  };

  const handleFileSelect = (file: File) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File quá lớn! Kích thước tối đa là 10MB");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "video/mp4",
      "audio/mpeg",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Định dạng file không được hỗ trợ");
      return;
    }

    setUploadingFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const removeFile = () => {
    setUploadingFile(null);
  };

  if (!currentRoom) {
    return (
      <div className="p-4 border-t border-gray-300 bg-gray-100">
        <div className="text-center text-gray-500">
          Chọn một phòng chat để bắt đầu trò chuyện
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-4 border-t border-gray-300 bg-white ${
        dragOver ? "bg-blue-50 border-blue-300" : ""
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* File upload preview */}
      {uploadingFile && (
        <div className="mb-4 p-3 bg-gray-100 rounded-lg flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {uploadingFile.type.startsWith("image/") ? (
              <Image className="h-5 w-5 text-blue-600" />
            ) : (
              <File className="h-5 w-5 text-gray-600" />
            )}
            <div>
              <div className="font-medium">{uploadingFile.name}</div>
              <div className="text-sm text-gray-500">
                {(uploadingFile.size / 1024 / 1024).toFixed(2)} MB
              </div>
            </div>
          </div>
          <button
            onClick={removeFile}
            className="p-1 hover:bg-gray-200 rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center space-x-3">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileInputChange}
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.txt,.mp4,.mp3"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
          title="Đính kèm file"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        <div className="flex-1 relative">
          <input
            type="text"
            value={message}
            onChange={handleInputChange}
            placeholder={
              uploadingFile ? "Thêm chú thích (tùy chọn)" : "Nhập tin nhắn..."
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
          />
        </div>

        <button
          type="submit"
          disabled={!message.trim() && !uploadingFile}
          className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="h-5 w-5" />
        </button>
      </form>

      {dragOver && (
        <div className="absolute inset-0 bg-blue-100 bg-opacity-75 flex items-center justify-center">
          <div className="text-blue-600 font-medium">
            Thả file vào đây để gửi
          </div>
        </div>
      )}
    </div>
  );
};

export default MessageInput;
