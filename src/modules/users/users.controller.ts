import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guard/roles.guard';
import { UsersService } from './users.service';
import { UserResponseDto } from './dto/user-response.dto';
import { RequestWithUser } from 'src/common/interfaces/request-with-user.interface';


@ApiTags("users")
@ApiBearerAuth("JWT-auth")
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {
    }


    @Get("me")
    @ApiOperation({ summary: "Obtener perfil de usuario actual" })
    @ApiResponse({
        status: 200,
        description: "El perfil del usuario",
        type: UserResponseDto,
    })
    @ApiResponse({
        status: 401,
        description: "Unathorized"
    })
    async getProfile(@Req() req: RequestWithUser): Promise<UserResponseDto> {
        return await this.usersService.findOne(req.user.id);
    }


}
