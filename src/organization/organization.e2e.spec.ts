import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PageRequest } from '../paging/page-request';
import { OrganizationDto } from './dto/organization.dto';
import { OrganizationModule } from './organization.module';
import { OrganizationService } from './organization.service';

describe('Organization', () => {
    let app: INestApplication;

    const organizations = [
        {
            name: 'Sagittis Placerat Industries',
            contactName: 'Tarik Ford',
            contactEmail: 'posuere.cubilia@protonmail.com',
            contactPhone: '1-358-203-2742',
            id: '41551481-47AF-3FF5-2A29-121AA356B9C2',
        },
    ];

    const page = {
        totalElements: 1,
        number: 1,
        size: 1,
        content: organizations,
    };

    const organizationService = {
        create: (_: OrganizationDto) => organizations[0],
        read: (_: PageRequest) => page,
        readById: (id: string) => getOrganization(id)!,
    };

    beforeEach(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [OrganizationModule],
        })
            .overrideProvider(OrganizationService)
            .useValue(organizationService)
            .compile();

        app = moduleRef.createNestApplication();
        await app.init();
    });

    describe('/GET', () => {
        it('Organization exists - Return Organization', () => {
            const id = '41551481-47AF-3FF5-2A29-121AA356B9C2';
            return request(app.getHttpServer())
                .get(`/organization/${id}`)
                .expect(200)
                .expect(getOrganization(id)!);
        });

        it('Organization does not exist - Return 404', () => {
            const id = '00000000-0000-0000-0000-000000000000';
            return request(app.getHttpServer())
                .get(`/organization/${id}`)
                .expect(404);
        });
    });

    describe('/POST', () => {
        it('Organization DTO is valid - Create organization', () => {
            const dto: OrganizationDto = {
                name: 'Christopher Carson',
                contactName: 'Angela Weaver',
                contactEmail: 'amet.diam@aol.edu',
                contactPhone: '(366) 211-7722',
            };
            return request(app.getHttpServer())
                .post('/organization')
                .send(dto)
                .expect(201)
                .expect(organizations[0]);
        });

        it('Organizations exist - Return organizations', () => {
            return request(app.getHttpServer())
                .post('/organization/search')
                .expect(200)
                .expect(page);
        });
    });

    afterAll(async () => {
        await app.close();
    });

    const getOrganization = (id: string) =>
        organizations.find((o) => o.id === id);
});
