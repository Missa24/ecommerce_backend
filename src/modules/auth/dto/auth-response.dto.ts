import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";

class UserAuthDto {
    @ApiProperty()
    id: string;

    @ApiProperty()
    email: string;

    @ApiProperty({ nullable: true })
    nombre: string | null;

    @ApiProperty({ nullable: true })
    apellido: string | null;

    @ApiProperty({ enum: Role })
    rol: Role;
}
export class AuthResponseDto {

    @ApiProperty()
    accessToken: string;

    @ApiProperty()
    refreshToken: string;

    @ApiProperty({ type: UserAuthDto })
    user: UserAuthDto;
}