import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class LoginDto {
    @ApiProperty({
        description: "User email adress",
        example: "jhon.doe@example.com"
    })
    @IsEmail({}, { message: "Ingresa un correo valido" })
    @IsNotEmpty({
        message: "El correo es obligatorio"
    })
    email: string;

    @ApiProperty({
        description: "User password",
        example: "P@ssw0rd123"
    })
    @IsString()
    @IsNotEmpty({ message: "La contraseña es obligatorio" })
    password: string;
}