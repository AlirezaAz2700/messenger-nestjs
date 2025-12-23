import { Body, Controller, HttpException, Post, Res, UseFilters, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { Response } from 'express';
import { LoginPipe } from './pipes/login.pipe';
import { SignupPipe } from './pipes/signup.pipe';
import { AuthFilter } from './filters/auth.filter';

@UseFilters(AuthFilter)
@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) {}

    @UsePipes(LoginPipe)
    @Post("login")
    async login (@Body() dto : LoginDto, @Res() res : Response) {
        const result = await this.authService.login(dto)

        if(!result) throw new HttpException("خطا در لاگین", 500)

        return res.json({
            success : true,
            message : "ورود موفقیت آمیز",
            token : result.accessToken
        })
    }

    @UsePipes(SignupPipe)
    @Post("signup")
    async signup (@Body() dto : SignupDto, @Res() res : Response) {
        const result = await this.authService.signup(dto)

        if(!result) throw new HttpException("خطا در ثبت نام", 500)

        return res.json({
            success : true,
            message : "ثبت نام موفقیت آمیز",
            token : result.accessToken
        })
    }
}