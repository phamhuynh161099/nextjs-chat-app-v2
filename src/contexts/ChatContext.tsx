"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { socketService } from "@/lib/socket";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";

interface Message {
  id: number;
  content: string;
  type: string;
  fileName?: string;
  fileUrl?: string;
  fileSize?: number;
  createdAt: string;
  sender: {
    id: number;
    username: string;
    avatar?: string;
  };
  room: {
    id: number;
    name: string;
  };
}

interface Room {
  id: number;
  name: string;
  description?: string;
  type: string;
  users: any[];
}

interface ChatContextType {
  rooms: Room[];
  currentRoom: Room | null;
  messages: Message[];
  onlineUsers: Set<number>;
  typingUsers: Map<number, string>;
  joinRoom: (roomId: number) => void;
  leaveRoom: (roomId: number) => void;
  sendMessage: (content: string, type?: string, fileData?: any) => void;
  setTyping: (isTyping: boolean) => void;
  uploadFile: (file: File) => Promise<any>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Map<number, string>>(
    new Map()
  );

  useEffect(() => {
    if (user) {
      const socket = socketService.getSocket();
      if (socket) {
        socket.on("connected", (data: any) => {
          console.log("Connected to chat:", data);
          joinRoom(currentRoom?.id || 1);
        });

        socket.on("userOnline", (data: any) => {
          setOnlineUsers((prev) => new Set(prev).add(data.userId));
        });

        socket.on("userOffline", (data: any) => {
          setOnlineUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(data.userId);
            return newSet;
          });
        });

        socket.on("joinedRoom", (data: any) => {
          console.log("Joined room:", data);
        });

        socket.on("roomMessages", (data: any) => {
          setMessages(data.messages.reverse());
        });

        socket.on("newMessage", (message: any) => {
          setMessages((prev) => [...prev, message]);
        });

        socket.on("userTyping", (data: any) => {
          if (data.isTyping) {
            setTypingUsers((prev) =>
              new Map(prev).set(data.userId, data.username)
            );
          } else {
            setTypingUsers((prev) => {
              const newMap = new Map(prev);
              newMap.delete(data.userId);
              return newMap;
            });
          }

          // Clear typing after 3 seconds
          setTimeout(() => {
            setTypingUsers((prev) => {
              const newMap = new Map(prev);
              newMap.delete(data.userId);
              return newMap;
            });
          }, 3000);
        });

        socket.on("messageError", (data: any) => {
          toast.error(data.error);
        });

        // Load rooms (you might want to fetch this from an API)
        setRooms([
          {
            id: 1, 
            name: "General",
            description: "General discussion",
            type: "public",
            users: [],
          },
          {
            id: 2,
            name: "Random",
            description: "Random chat",
            type: "public",
            users: [],
          },
        ]);

        return () => {
          socket.off("connected");
          socket.off("userOnline");
          socket.off("userOffline");
          socket.off("joinedRoom");
          socket.off("roomMessages");
          socket.off("newMessage");
          socket.off("userTyping");
          socket.off("messageError");
        };
      }
    }
  }, [user]);

  const joinRoom = (roomId: number) => {
    const socket = socketService.getSocket();
    if (socket) {
      if (currentRoom) {
        socket.emit("leaveRoom", { roomId: currentRoom.id });
      }

      socket.emit("joinRoom", { roomId });
      const room = rooms.find((r) => r.id === roomId);
      setCurrentRoom(room || null);
      setMessages([]);
    }
  };

  const leaveRoom = (roomId: number) => {
    const socket = socketService.getSocket();
    if (socket) {
      socket.emit("leaveRoom", { roomId });
      setCurrentRoom(null);
      setMessages([]);
    }
  };

  const sendMessage = (content: string, type = "text", fileData?: any) => {
    const socket = socketService.getSocket();
    if (socket && currentRoom) {
      socket.emit("sendMessage", {
        content,
        roomId: currentRoom.id,
        type,
        ...fileData,
      });
    }
  };

  const setTyping = (isTyping: boolean) => {
    const socket = socketService.getSocket();
    if (socket && currentRoom) {
      socket.emit("typing", {
        roomId: currentRoom.id,
        isTyping,
      });
    }
  };

  const uploadFile = async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8000/upload/file", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return await response.json();
    } catch (error) {
      toast.error("Tải file thất bại");
      throw error;
    }
  };

  return (
    <ChatContext.Provider
      value={{
        rooms,
        currentRoom,
        messages,
        onlineUsers,
        typingUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        setTyping,
        uploadFile,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
