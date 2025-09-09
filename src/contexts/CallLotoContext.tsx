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
import { se } from "date-fns/locale";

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
  isCalling: boolean;
  currentRoom: string | null;
  messages: Message[];
  onlineUsers: Set<number>;
  typingUsers: Map<number, string>;
  matchInfor: IMatchInfor;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: number) => void;
  sendMessage: (content: string, type?: string, fileData?: any) => void;
  setTyping: (isTyping: boolean) => void;
  callLoto: () => void;
  newGame: () => void;
}

interface IMatchInfor {
  //* mã id của của ván game
  current_match: string;
  history_number: number[];
  current_number: number | null;
}

const CallLotoContext = createContext<ChatContextType | undefined>(undefined);

export const CallLotoProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [socketId, setSocketId] = useState<string | null>(null);

  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Map<number, string>>(
    new Map()
  );

  const [matchInfor, setMatchInfor] = useState<IMatchInfor>({
    current_match: "",
    history_number: [],
    current_number: null,
  });

  const [isCalling, setIsCalling] = useState<boolean>(false);
  const [force, setForce] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      if (localStorage.getItem("token")) {
        let token = localStorage.getItem("token") || "";
        socketCallLotoService.connect(token);
      }

      const socket = socketCallLotoService.getSocket();
      if (socket) {
        /**
         * ✔
         */
        socket.on("connected", (data: any) => {
          joinRoom();
          console.log("ws::call-loto>>Connected to chat:", data);
        });

        /**
         * ✔
         */
        socket.on("userOnline", (data: any) => {
          setOnlineUsers((prev) => new Set(prev).add(data.userId));
        });

        /**
         * ✔
         */
        socket.on("userOffline", (data: any) => {
          setOnlineUsers((prev) => {
            const newSet = new Set(prev);
            newSet.delete(data.userId);
            return newSet;
          });
        });

        /**
         * Receive infor when join room success
         * Fixed room: 'g_loto'
         */
        socket.on("joinedRoom", (data: any) => {
          console.log("ws::call-loto>>Joined room:", data);
        });

        socket.on("roomMatch", (data: any) => {
          console.log("🙌current data", data.match);
          setMatchInfor(data.match);
        });

        socket.on("newNumber", (data: any) => {
          console.log("🙌 EVT:New-Number current data", data.match);
          setMatchInfor(data.match);
          setIsCalling(false);
        });

        socket.on("createdNewGame", (data: any) => {
          console.log("🙌 EVT:Created-New-Game current data", data.match);
          setMatchInfor(data.match);

          toast.success("New Game Start");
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

        socket.on("error", (data: any) => {
          toast.error(data.error);
          console.log("error", data.error);
          setIsCalling(false);
        });

        return () => {
          socket.off("connected");
          socket.off("userOnline");
          socket.off("userOffline");
          socket.off("joinedRoom");
          socket.off("roomMessages");
          socket.off("newNumber");
          socket.off("userTyping");
          socket.off("messageError");
          socket.off("createdNewGame");
          socket.off("error");
        };
      }
    }
  }, [user, force]);

  /**
   * Cố định 1 room <g_loto>
   */
  const joinRoom = (roomId: string = "g_loto") => {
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
    setIsCalling(true);
    console.log("ws:loto:callLoto");
    const socket = socketCallLotoService.getSocket();

    socket.emit("callLoto", {
      roomId: "g_loto",
      matchId: matchInfor.current_match,
    });

    // setTimeout(() => {
    //   setIsCalling(false);
    // }, 5000);
  };

  /**
   * Tao ván mới
   */
  const newGame = () => {
    console.log("ws::call-loto>>New Game");
    const socket = socketCallLotoService.getSocket();
    socket.emit("newGame", {
      roomId: "g_loto",
    });
  };

  return (
    <CallLotoContext.Provider
      value={{
        isCalling,
        currentRoom,
        matchInfor,
        messages,
        onlineUsers,
        typingUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        setTyping,
        callLoto,
        newGame,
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
