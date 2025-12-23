import { Module } from '@nestjs/common';
import { MessageService } from './message.service';
import { MessageController } from './message.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
    controllers: [MessageController],
    providers: [MessageService],
    exports : [
        MessageService,
    ],
    imports : [
        AuthModule
    ]
})
export class MessageModule { }
