import { Body, Controller, Get, Header, Param, Req, Res } from '@nestjs/common';
import { MessageService } from './message.service';
import { AuthService } from '../auth/auth.service';
import { Response } from 'express';

@Controller('message')
export class MessageController {
    constructor(
        private readonly messageService: MessageService,
        private readonly authService: AuthService
    ) { }

    @Get(":id")
    async getMessages(@Param("id") userId: string, @Res() res: Response, @Req() req : Request) {
        const currentUser = await this.authService.verifyToken(req.headers["authorization"])

        const messages = await this.messageService.getChatMessages(currentUser.userId, userId)
 
        return res.status(200).json({
            success: true,
            message: "اطلاعات با موفقیت دریافت شد",
            data: messages.map((message) => ({
                id: message.id,
                createdAt: new Date(message.createdAt).toLocaleString("fa-AF", {
                    hour : "2-digit",
                    minute : "2-digit",
                    hourCycle : "h24",
                    year : undefined,
                    hour12 : false
                }),
                content : message.content,
                isMe: message.senderId === currentUser.userId,
                senderId: message.senderId,
                receiverId: message.receiverId
            }))
        })
    }
}