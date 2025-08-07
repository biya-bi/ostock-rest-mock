import { HttpException, Injectable } from '@nestjs/common';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Page } from '../paging/page';
import { PageRange } from '../paging/page-range';
import { PageRequest } from '../paging/page-request';
import { Organization } from './models/organization';
import { OrganizationDto } from './dto/organization.dto';

const dataFile = `${__dirname}/../data/organizations.json`;

@Injectable()
export class OrganizationService {
    async create(dto: OrganizationDto): Promise<Organization> {
        const organizations = this.getEntities<Organization>();

        const organization: Organization = {
            ...dto,
            id: uuidv4(),
        };

        organizations.push(organization);

        fs.writeFileSync(dataFile, JSON.stringify(organizations));

        return organization;
    }

    async read(request: PageRequest): Promise<Page<Organization>> {
        request = request ?? {};
        const organizations = this.getEntities<Organization>();

        const totalElements = organizations.length;
        const number = Number(request.pageNumber || 0);
        const size = Math.min(
            request.pageSize ? request.pageSize : 20,
            totalElements,
        );
        const { start, end } = this.getPageRange(number, size, totalElements);

        const content = organizations.slice(start, end);

        return { content, totalElements: organizations.length, number, size };
    }

    async readById(id: string): Promise<Organization> {
        const organization = this.getEntity<Organization>(
            (entity) => entity.id === id,
        );
        return organization;
    }

    async update(
        id: string,
        organization: Organization,
    ): Promise<Organization> {
        const organizations = this.getEntities<Organization>();
        const existingOrganization = this.getEntity<Organization>(
            (entity) => entity.id === id,
            organizations,
        );
        const updatedOrganization = {
            ...existingOrganization,
            ...organization,
        };
        const index = organizations.indexOf(existingOrganization);
        organizations.splice(index, 1, updatedOrganization);
        fs.writeFileSync(dataFile, JSON.stringify(organizations));
        return updatedOrganization;
    }

    async deleteById(id: string): Promise<void> {
        const organizations = this.getEntities<Organization>();
        const organization = this.getEntity<Organization>(
            (entity) => entity.id === id,
            organizations,
        );
        const index = organizations.indexOf(organization);
        organizations.splice(index, 1);
        fs.writeFileSync(dataFile, JSON.stringify(organizations));
    }

    private getPageRange(
        number: number,
        size: number,
        totalElements: number,
    ): PageRange {
        if (!totalElements) {
            return { start: 0, end: 0 };
        }
        const start = Math.max(number * size, 0);
        const end = Math.min(start + size, totalElements);
        return { start, end };
    }

    private getEntities<T>() {
        return JSON.parse(
            fs.readFileSync(path.resolve(dataFile), 'utf-8'),
        ) as T[];
    }

    private getEntity<T>(predicate: (entity: T) => boolean, entities?: T[]) {
        if (!entities?.length) {
            entities = this.getEntities<T>();
        }
        const existingEntity = entities.find((entity) => predicate(entity));
        if (!existingEntity) {
            throw new HttpException('Not found', 404);
        }
        return existingEntity;
    }
}
