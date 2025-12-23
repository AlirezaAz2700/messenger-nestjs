import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport"
import { Strategy } from "passport-jwt"


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
    constructor() {
        super({
            jwtFromRequest: (req: any) => {
                return req.cookies["access-token"] || null
            },
            secretOrKey: process.env.JWT_ACCESS_SECRET as string
        })
    }

    validate(req: Request, payload: any) {
        if (!payload) throw new UnauthorizedException()

        return {
            userId: payload.userId
        }
    }
}