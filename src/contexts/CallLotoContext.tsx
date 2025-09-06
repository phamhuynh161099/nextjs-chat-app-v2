"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";
import { socketCallLotoService } from "@/lib/socket-call-loto";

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
  currentRoom: string | null;
  messages: Message[];
  onlineUsers: Set<number>;
  typingUsers: Map<number, string>;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: number) => void;
  sendMessage: (content: string, type?: string, fileData?: any) => void;
  setTyping: (isTyping: boolean) => void;
  callLoto: () => void;
}

const CallLotoContext = createContext<ChatContextType | undefined>(undefined);

export const CallLotoProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Map<number, string>>(
    new Map()
  );

  useEffect(() => {
    if (user) {
      socketCallLotoService.connect(localStorage.getItem("token") as string);

      const socket = socketCallLotoService.getSocket();
      if (socket) {
        socket.on("connected", (data: any) => {
          console.log("Connected to chat:", data);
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

  /**
   * Cố định 1 room <g_loto>
   */
  const joinRoom = (roomId: string) => {
    const socket = socketCallLotoService.getSocket();
    console.log("ws::loto >> Join Room", socket);
    if (socket) {
      if (currentRoom) {
        socket.emit("leaveRoom", { roomId: "g_loto" });
      }

      setCurrentRoom("g_loto");
      socket.emit("joinRoom", { roomId: "g_loto" });
      setMessages([]);
    }
  };

  const leaveRoom = (roomId: number) => {
    const socket = socketCallLotoService.getSocket();
    if (socket) {
      socket.emit("leaveRoom", { roomId });
      setCurrentRoom(null);
      setMessages([]);
    }
  };

  const sendMessage = (content: string, type = "text", fileData?: any) => {
    const socket = socketCallLotoService.getSocket();
    if (socket && currentRoom) {
      socket.emit("sendMessage", {
        content,
        roomId: currentRoom,
        type,
        ...fileData,
      });
    }
  };

  const setTyping = (isTyping: boolean) => {
    const socket = socketCallLotoService.getSocket();
    if (socket && currentRoom) {
      socket.emit("typing", {
        roomId: currentRoom,
        isTyping,
      });
    }
  };

  const callLoto = () => {
    console.log("ws:loto:callLoto");
    const socket = socketCallLotoService.getSocket();

    socket.emit("callLoto", {
      roomId: 1,
    });
    if (socket && currentRoom) {
      socket.emit("callLoto", {
        roomId: currentRoom,
      });
    }
  };

  return (
    <CallLotoContext.Provider
      value={{
        currentRoom,
        messages,
        onlineUsers,
        typingUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        setTyping,
        callLoto,
      }}
    >
      {children}
    </CallLotoContext.Provider>
  );
};

export const useCallLoto = () => {
  const context = useContext(CallLotoContext);
  if (context === undefined) {
    throw new Error("useCallLoto must be used within a CallLotoProvider");
  }
  return context;
};
