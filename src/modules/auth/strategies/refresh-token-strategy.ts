import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, ExtractJwt } from "passport-jwt"
import { PrismaService } from "src/prisma/prisma.service";
import { Request } from "express"
import { Injectable, UnauthorizedException } from "@nestjs/common";
import * as bcrypt from "bcrypt"

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, "jwt-refresh") {

    constructor(
        private configService: ConfigService,
        private prisma: PrismaService,
    ) {

        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>("JWT_REFRESH_SECRET"),
            passReqToCallback: true,
        })
    }

    async validate(req: Request, payload: { sub: string; email: string }) {
        console.log("RefreshTokenStrategy.validate cambio");
        console.log("Payload: ", { sub: payload.sub, email: payload.email });

        const authHeader = req.headers.authorization;
        if (!authHeader) {
            console.log("no se encontró ningún encabezado de autorización")
            throw new UnauthorizedException("No se proporciona token de actualización");
        }

        const refreshToken = authHeader.replace("Bearer", "").trim();
        if (!refreshToken) {
            throw new UnauthorizedException(
                "El token de actualización está vacío después de la extracción."
            )
        }

        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: {
                id: true,
                email: true,
                rol: true,
                refreshToken: true,
            }
        });

        if (!user || !user.refreshToken) {
            throw new UnauthorizedException("token de actualización no válido")
        }
        const refreshTokenMatches = await bcrypt.compare(
            refreshToken, user.refreshToken
        );
        if (!refreshTokenMatches) {
            throw new UnauthorizedException("La actualización no válida no coincide.");
        }

        return { id: user.id, email: user.email, rol: user.rol }
    }
}