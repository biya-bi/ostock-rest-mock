import { SetMetadata } from '@nestjs/common';

export const DtoListName = (value: string) => SetMetadata('contentKey', value);
