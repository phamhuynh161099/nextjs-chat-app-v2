//@ts-ignore
import { io, Socket } from 'socket.io-client';

class SocketCallLotoService {
    private socket: any | null = null;

    //@ts-ignore
    connect(token: string): Socket {
        if (!this.socket) {
            this.socket = io('http://localhost:8000/call-loto', {
                auth: {
                    token,
                },
            });
        }
        return this.socket;
    }

    //@ts-ignore

    getSocket(): Socket | null {
        return this.socket;
    }

    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}

export const socketCallLotoService = new SocketCallLotoService();