import { IsEmail, IsNotEmpty, IsPhoneNumber } from 'class-validator';

export class OrganizationDto {
    @IsNotEmpty()
    name?: string;

    @IsNotEmpty()
    contactName?: string;

    @IsEmail()
    contactEmail?: string;

    @IsPhoneNumber()
    contactPhone?: string;
}
