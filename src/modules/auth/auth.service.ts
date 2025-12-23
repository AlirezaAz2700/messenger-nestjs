import { ConflictException, HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login.dto';
import { hash, compare } from "bcryptjs"
import { JwtService } from "@nestjs/jwt"
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
    constructor (
        private userService : UserService,
        private jwtService : JwtService
    ) {}

    async login (dto : LoginDto) {
        const exists = await this.userService.getByEmail(dto.email)
        if(!exists) throw new UnauthorizedException("ایمیل یا رمز عبور اشتباه است")

        const isValidPassword = await compare(dto.password, exists.password)
        if(!isValidPassword) throw new UnauthorizedException("ایمیل یا رمز عبور اشتباه است")

        const accessToken = await this.generateToken(exists.id)

        return {
            accessToken
        }
    }

    async signup (dto : SignupDto) {
        const exists = await this.userService.getByEmail(dto.email)
        if(exists) throw new ConflictException("کاربر با این ایمیل قبلا ثبت شده است")

        const hashedPassword = await hash(dto.password, 10)

        const user = await this.userService.create({
            email : dto.email,
            name : dto.name,
            password : hashedPassword
        })

        if(!user) throw new HttpException("خطا در ثبت نام کاربر", 500)

        const accessToken = await this.generateToken(user.id)

        return {
            accessToken
        }
    }

    
    async generateToken (userId : string) {
        const token = await this.jwtService.sign({ userId }, {
            secret : process.env.JWT_SECRET,
            expiresIn : "7d",
        })

        return token
    }
    async verifyToken (token : string) {
        const decoded = await this.jwtService.verify(token, {
            secret : process.env.JWT_SECRET || "aaaa-aaaa-aaaa-aaaa"
        })

        return decoded as { userId : string }
    }
}