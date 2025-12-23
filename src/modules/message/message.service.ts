import { DatabaseService } from '@/src/infrastructure/database/database.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MessageService {
    constructor (
        private database : DatabaseService
    ) {}

    async getChatMessages (meId : string, otherId : string) {
        const messages = await this.database.message.findMany({
            orderBy : { createdAt : "asc" },
            where : {
                OR : [
                    { senderId : meId, receiverId : otherId },
                    { senderId : otherId, receiverId : meId }
                ]
            },
            select : {
                id : true,
                content : true,
                senderId : true,
                receiverId : true,
                createdAt : true
            }
        })

        return messages || []
    }

    async create (dto : {
        content : string,
        senderId : string,
        receiverId : string
    }) {
        const created = await this.database.message.create({
            data : {
                content : dto.content,
                createdAt : new Date(),
                receiverId : dto.receiverId,
                senderId : dto.senderId
            }
        })

        return created
    }
}
