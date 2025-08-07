import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { GLOBAL_PREFIX } from '../global.prefix';
import { Page } from '../paging/page';

@Injectable()
export class HateoasInterceptor implements NestInterceptor {
    constructor(private readonly reflector: Reflector) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const controllerPath = this.reflector.get<string>(
            'path',
            context.getClass(),
        );
        const httpContext = context.switchToHttp();
        const req = httpContext.getRequest<Request>();
        const url = `${req.protocol}://${req.get('Host')}/${GLOBAL_PREFIX}/${controllerPath}`;
        const contentKey = this.reflector.get<string>(
            'contentKey',
            context.getHandler(),
        );

        return next.handle().pipe(
            map((data) => {
                if (!this.canAddLinks(data)) {
                    return data;
                }
                if (Array.isArray(data)) {
                    return (data as []).map((item) => this.addLinks(item, url));
                }
                if (this.isPage(data)) {
                    const page = data as Page<any>;
                    const content = page.content.map((item) =>
                        this.addLinks(item, url),
                    );
                    return {
                        _embedded: { [contentKey]: content },
                        totalElements: Number(page.totalElements),
                        number: Number(page.number),
                        size: Number(page.size),
                    };
                }
                return this.addLinks(data, url);
            }),
        );
    }

    private addLinks(obj: any, url: string): any {
        if (!obj?.['id']) {
            return obj;
        }
        return {
            ...obj,
            _links: {
                self: { href: `${url}/${obj.id}` },
                update: { href: `${url}/${obj.id}` },
                delete: { href: `${url}/${obj.id}` },
            },
        };
    }

    // private addLinks(obj: any, url: string): any {
    // 	if (Array.isArray(obj)) {
    // 		return (obj as []).map(item => this.addLinks(item, url));
    // 	}
    // 	if (!obj?.['id']) {
    // 		return obj;
    // 	}
    // 	return {
    // 		...obj,
    // 		_links: {
    // 			self: { href: `${url}/${obj.id}` },
    // 			update: { href: `${url}/${obj.id}` },
    // 			delete: { href: `${url}/${obj.id}` },
    // 		},
    // 	};
    // }

    private canAddLinks(obj: any): boolean {
        return !(
            obj instanceof String ||
            obj instanceof Boolean ||
            obj instanceof Number ||
            obj instanceof Date ||
            obj instanceof Map
        );
    }

    private isPage(obj: any): obj is Page<any> {
        return (
            typeof obj === 'object' &&
            obj !== null &&
            typeof obj.totalElements === 'number' &&
            typeof obj.number === 'number' &&
            typeof obj.size === 'number' &&
            Array.isArray(obj.content)
        );
    }
}
