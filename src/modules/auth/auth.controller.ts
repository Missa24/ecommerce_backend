import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { RefreshTokenGuard } from '../../common/guard/refresh-token.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService) { }

    @Post("register")
    @HttpCode(201)
    @ApiOperation({
        summary: "Registrar un nuevo usuario",
        description: "Crea una nueva cuenta de usuario",
    })
    @ApiResponse({
        status: 201,
        description: "Usuario registrado exitosamente",
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 400,
        description: "Solicitud incorrecta, validación fallida o el usuario ya existe"
    })
    @ApiResponse({
        status: 429,
        description: "Demasiadas solicitudes. Límite de peticiones excedido"
    })
    async Register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
        return this.authService.register(registerDto);
    }

    @Post("refresh")
    @HttpCode(HttpStatus.OK)
    @UseGuards(RefreshTokenGuard)
    @ApiOperation({
        summary: "Refrescar tokens",
        description: "Genera nuevos tokens de acceso y refresco usando un refresh token válido",
    })
    @ApiResponse({
        status: 200,
        description: "Tokens refrescados exitosamente",
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 401,
        description: "No autorizado, refresh token inválido o expirado"
    })
    @ApiResponse({
        status: 429,
        description: "Demasiadas solicitudes. Límite de peticiones excedido"
    })
    async Refresh(@GetUser("id") userId: string): Promise<AuthResponseDto> {
        return this.authService.refreshTokens(userId);
    }

    @Post("logout")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @ApiOperation({
        summary: "Cerrar sesión",
        description: "Cierra la sesión del usuario invalidando el refresh token",
    })
    @ApiResponse({
        status: 200,
        description: "Sesión cerrada exitosamente",
        schema: {
            example: { message: "Sesión cerrada correctamente" }
        }
    })
    @ApiResponse({
        status: 401,
        description: "No autorizado, token inválido"
    })
    @ApiResponse({
        status: 429,
        description: "Demasiadas solicitudes. Límite de peticiones excedido"
    })
    async logout(@GetUser("id") userId: string): Promise<{ message: string }> {
        await this.authService.logout(userId);
        return {
            message: "Sesión cerrada correctamente"
        };
    }

    @Post("login")
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: "Iniciar sesión",
        description: "Autentica al usuario y retorna tokens de acceso y refresco",
    })
    @ApiResponse({
        status: 200,
        description: "Inicio de sesión exitoso",
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 400,
        description: "Solicitud incorrecta, formato de credenciales inválido"
    })
    @ApiResponse({
        status: 401,
        description: "No autorizado, credenciales inválidas"
    })
    @ApiResponse({
        status: 429,
        description: "Demasiadas solicitudes. Límite de peticiones excedido"
    })
    async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
        return this.authService.login(loginDto);
    }

}