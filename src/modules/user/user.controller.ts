import { Controller, Get, Param, Res } from '@nestjs/common';
import { UserService } from './user.service';
import { Response } from 'express';

@Controller('user')
export class UserController {
    constructor(
        private readonly userService: UserService
    ) {}

    @Get(":id")
    async getUser (
        @Param("id") id : string,
        @Res() res : Response
    ) {
        const user = await this.userService.getById(id)

        return res.status(200).json({
            success : true,
            message : "اطلاعات کاربر با موفقیت دریافت شد",
            user : {
                id : user?.id,
                name : user?.name,
                avatar : user?.avatar
            }
        })
    }
}