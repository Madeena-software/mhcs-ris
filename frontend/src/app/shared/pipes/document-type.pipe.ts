import { Pipe, PipeTransform } from '@angular/core';
import { I18nService } from '@shared/services/i18n.service';

@Pipe({ name: 'documentType', pure: false })
export class DocumentTypePipe implements PipeTransform {
  constructor(private i18n: I18nService) {}

  transform(type: string | number, country: string | number): string {
    if (this.i18n.language === 'id' && String(country) === '360' && String(type) === '1') {
      return this.i18n.instant('DOCUMENT_TYPES.KTP');
    }
    return this.i18n.instant('DOCUMENT_TYPES.' + type);
  }
}
