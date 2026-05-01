import { ConflictException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import * as bcrypt from "bcrypt"
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import { LoginDto } from './dto/login.dto';
@Injectable()
export class AuthService {

    private readonly SALT_ROUNDS = 10;
    constructor(private prisma: PrismaService, private jwtService: JwtService) { }

    async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
        const { email, password, nombre, apellido } = registerDto;

        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        })

        if (existingUser) {
            throw new ConflictException("Ya existe el usuario con ese correo")
        }

        try {
            const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);
            const user = await this.prisma.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    nombre,
                    apellido,
                },
                select: {
                    id: true,
                    email: true,
                    nombre: true,
                    apellido: true,
                    rol: true,
                    password: false,
                }
            })

            const tokens = await this.generateTokens(user.id, user.email)

            await this.updateRefreshtoken(user.id, tokens.refreshToken)

            return {
                ...tokens,
                user,
            }
        } catch (error) {
            console.error("Error durante el registro del usuario", error);
            throw new InternalServerErrorException("ha sucedido un error durante el registro");
        }
    }

    private async generateTokens(
        userId: string,
        email: string
    ): Promise<{ accessToken: string; refreshToken: string }> {

        const payload = { sub: userId, email };
        const refreshId = randomBytes(16).toString("hex");

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                expiresIn: "15m",
            }),

            this.jwtService.signAsync(
                {
                    ...payload,
                    jti: refreshId,
                },
                {
                    expiresIn: "7d",
                }
            ),
        ]);

        return { accessToken, refreshToken };
    }

    async updateRefreshtoken(userId: string, refreshToken: string): Promise<void> {
        await this.prisma.user.update({
            where: {
                id: userId
            },
            data: { refreshToken }
        })
    }

    async refreshTokens(userId: string): Promise<AuthResponseDto> {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                nombre: true,
                apellido: true,
                rol: true
            }
        })
        if (!user) {
            throw new UnauthorizedException("Usuario no encontrador");
        }

        const tokens = await this.generateTokens(user.id, user.email);
        await this.updateRefreshtoken(user.id, tokens.refreshToken);

        return {
            ...tokens,
            user
        };
    }

    async logout(userId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { refreshToken: null }
        })
    }

    async login(loginDto: LoginDto): Promise<AuthResponseDto> {
        const { email, password } = loginDto;
        const user = await this.prisma.user.findUnique({
            where: { email }
        })
        if (!user || (await bcrypt.compare(password, user.password))) {
            throw new UnauthorizedException("Correo invalido o contraseña")
        }
        const tokens = await this.generateTokens(user.id, user.email)

        await this.updateRefreshtoken(user.id, tokens.refreshToken);

        return {
            ...tokens,
            user: {
                id: user.id,
                email: user.email,
                nombre: user.nombre,
                apellido: user.apellido,
                rol: user.rol,
            }
        }
    }
}
