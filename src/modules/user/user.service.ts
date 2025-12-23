import { DatabaseService } from '@/src/infrastructure/database/database.service';
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
    constructor (
        private database : DatabaseService
    ) {}

    async getByEmail (email : string) {
        const user = await this.database.user.findUnique({
            where : { email }
        })

        return user
    }   

    async getById (id : string) {
        const user = await this.database.user.findUnique({
            where : { id }
        })

        return user
    }

    async create (dto : CreateUserDto) {
        try {
            const created = await this.database.user.create({
                data : {
                    ...dto,
                    createdAt : new Date()
                }
            })

            return created || null
        } catch (error) {
            return null
        }
    }
}