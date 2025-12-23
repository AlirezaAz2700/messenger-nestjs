import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { DatabaseModule } from '@/src/infrastructure/database/database.module';
import { MessageModule } from '../message/message.module';

@Module({
    providers: [ChatGateway],
    imports: [
        AuthModule,
        UserModule,
        DatabaseModule,
        MessageModule
    ]
})
export class ChatModule { }
