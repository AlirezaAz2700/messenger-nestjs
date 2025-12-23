import { Logger } from '@nestjs/common';
import {
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
    WsException
} from '@nestjs/websockets';
import { Server, Socket } from "socket.io"
import { AuthService } from '../auth/auth.service';
import { UserService } from '../user/user.service';
import { DatabaseService } from '@/src/infrastructure/database/database.service';
import { MessageService } from '../message/message.service';



@WebSocketGateway({
    cors: {
        origin: [
            "https://localhost:4000",
            "https://10.248.44.148:4000",
            "https://200.200.5.176:4000",
            "https://200.200.5.239:4000",
            "0.0.0.0"
        ]
    },
    namespace: "chat"
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor(
        private authService: AuthService,
        private userService: UserService,
        private database: DatabaseService,
        private messageService: MessageService
    ) { }

    @WebSocketServer()
    server: Server

    async handleConnection(client: Socket) {
        const token = client.handshake.auth.token

        const { userId } = await this.authService.verifyToken(token)
        const user = await this.userService.getById(userId)

        if (!user) {
            client.disconnect()
        }

        client.data.userId = await userId
        await client.join(userId)
        this.emitOnlineUsers(client)

        client.broadcast.emit("user-status", (() => {
            return {
                userId: client.data.userId,
                status: "online"
            }
        })())
    }
    async handleDisconnect(client: Socket) {
        this.emitOnlineUsers(client)
        client.broadcast.emit("user-status", {
            userId: client.data.userId,
            status: "offline"
        })
    }

    async emitOnlineUsers(client: Socket) {
        const onlineUsersIds = Array.from((this.server.sockets as any).values())
            .map((s: any) => s.data.userId)
            .filter(Boolean)

        const users = await this.database.user.findMany({
            where: {
                id: {
                    in: onlineUsersIds
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true
            }
        })


        client.emit("online-users", users.filter(user => user.id !== client.data.userId))
        onlineUsersIds.forEach(userId => {
            this.server.to(userId).emit("online-users", users.filter(user => user.id !== userId))
            client.emit("user-status", {
                sallam: "sallam",
                userId: userId,
                status: "online"
            })
        })


    }


    @SubscribeMessage("connected")
    async connectedUser(
        @ConnectedSocket() client: Socket
    ) {
        const onlineUsersIds = Array.from((this.server.sockets as any).values())
            .map((s: any) => s.data.userId)
            .filter(Boolean)

        onlineUsersIds.forEach(userId => client.emit("user-status", ({
            userId: userId,
            status: "online"
        })))
    }

    @SubscribeMessage("user-action")
    async userStatus(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: {
            to: string,
            status: string
        },
    ) {
        this.server.to(payload.to).emit("user-action", payload.status)
    }

    @SubscribeMessage('private-message')
    async handleMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() payload: {
            to: string,
            message: string
        }
    ) {
        const createdMassage = await this.messageService.create({
            content: payload.message,
            receiverId: payload.to,
            senderId: client.data.userId,

        })

        this.server.to(payload.to).emit("private-message", {
            content: createdMassage.content,
            createdAt: new Date(createdMassage.createdAt).toLocaleString("fa-AF", {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h24",
                year: undefined,
                hour12: false
            }),
            isMe: false
        })

        client.emit("private-message", {
            content: createdMassage.content,
            createdAt: new Date(createdMassage.createdAt).toLocaleString("fa-AF", {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h24",
                year: undefined,
                hour12: false
            }),
            isMe: true
        })
    }

    // ========= Call ==========
    @SubscribeMessage("call:user")
    async handleCallUser(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string,
            callType: "audio" | "video"
        }
    ) {
        const fromUserId = client.data.userId

        const fromUserInfo = await this.userService.getById(fromUserId)
        if (!fromUserInfo) return

        this.server.to(body.targetUserId).emit("call:incoming", {
            fromUser: {
                id: fromUserInfo.id,
                name: fromUserInfo.name,
                avatar: fromUserInfo.avatar || null,
            },
            callType: body.callType
        })
    }

    @SubscribeMessage("call:accept")
    async handleCallAccept(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string
        }
    ) {
        const user = await this.userService.getById(client.data.userId)

        if (!user) return
        this.server.to(body.targetUserId).emit("call:accept", {
            targetUser: {
                id: user.id,
                name: user.name,
                avatar: user.avatar
            }
        })
    }

    @SubscribeMessage("call:reject")
    async handleCallReject(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string
        }
    ) {

        this.server.to(body.targetUserId).emit("call:reject", {
            fromUserId: client.data.userId
        })
    }

    @SubscribeMessage("call:signal")
    async handleCallSignal(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string,
            signal: any
        }
    ) {
        const user = await this.userService.getById(client.data.userId)
        if (!user) return

        this.server.to(body.targetUserId).emit("call:signal", {
            targetUser: {
                id: user.id,
                name: user.name,
                avatar: user.avatar
            },
            signal: body.signal
        })
    }

    @SubscribeMessage("call:end")
    handleCallEnd(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string
        }
    ) {

        this.server.to(body.targetUserId).emit("call:end")
    }

    @SubscribeMessage("call:offer")
    async handleCallOffer(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string,
            signal: any
        }
    ) {
        this.server.to(body.targetUserId).emit("call:offer", {
            signal: body.signal
        })
    }

    @SubscribeMessage("call:answer")
    async handleCallAnswer(
        @ConnectedSocket() client: Socket,
        @MessageBody() body: {
            targetUserId: string,
            signal: string
        }
    ) {

        this.server.to(body.targetUserId).emit("call:answer", {
            signal: body.signal
        })
    }
}