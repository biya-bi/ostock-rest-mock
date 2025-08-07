import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpException,
    Param,
    ParseUUIDPipe,
    Post,
    Put,
    Query,
    UseInterceptors,
} from '@nestjs/common';
import { Page } from 'src/paging/page';
import { PageRequest } from '../paging/page-request';
import { DtoListName } from '../decorators/dto-list-name';
import { OrganizationDto } from './dto/organization.dto';
import { Organization } from './models/organization';
import { OrganizationService } from './organization.service';
import { HateoasInterceptor } from 'src/hateoas/hateoas.interceptor';

@Controller('organization')
@UseInterceptors(HateoasInterceptor)
export class OrganizationController {
    constructor(private readonly organizationService: OrganizationService) {}

    @Post()
    async create(@Body() dto: OrganizationDto): Promise<Organization> {
        return this.organizationService.create(dto);
    }

    @Post('/search')
    @HttpCode(200)
    @DtoListName('organizationDtoList')
    async read(@Query() request: PageRequest): Promise<Page<Organization>> {
        return this.organizationService.read(request);
    }

    @Get('/:id')
    async readById(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<Organization> {
        const organization = await this.organizationService.readById(id);
        if (!organization) {
            throw new HttpException('Not found', 404);
        }
        return organization;
    }

    @Put('/:id')
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() organization: Organization,
    ): Promise<Organization> {
        return this.organizationService.update(id, organization);
    }

    @Delete('/:id')
    async deleteById(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
        return this.organizationService.deleteById(id);
    }
}
