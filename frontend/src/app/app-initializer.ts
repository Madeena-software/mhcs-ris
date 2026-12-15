import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';

//--------------------------------------------------------------------------------------------------------------------//
// IMPORTS:
//--------------------------------------------------------------------------------------------------------------------//
import { SharedPropertiesService } from '@shared/services/shared-properties.service';   // Shared Properties
import { SharedFunctionsService } from '@shared/services/shared-functions.service';     // Shared Functions
import { FileSettingsService } from '@shared/services/file-settings.service';           // File Settings Service
import { I18nService } from '@shared/services/i18n.service';                            // I18n service
import { mergeMap, tap } from 'rxjs/operators';                                         // Reactive Extensions (RxJS)
//--------------------------------------------------------------------------------------------------------------------//

@Injectable()
export class AppInitializer {
  //Inject services to the constructor:
  constructor(
    public sharedProp       : SharedPropertiesService,
    public sharedFunctions  : SharedFunctionsService,
    public fileSettings     : FileSettingsService,
    public i18n             : I18nService,
    @Inject(DOCUMENT) private document: Document
  ) {}

  initializeApp(): () => Promise<void> {
    // Create observable:
    const obsFileSettings = this.fileSettings.loadFileSettings();

    // Create observable pipeline:
    // Load settings then translations for defined lang.
    const obsInit = obsFileSettings.pipe(
      mergeMap((fileData) => {
        const lang = String(fileData.appSettings?.language || 'en').trim().toLowerCase().split(/[-_]/)[0];

        if (lang === 'id' && fileData.FullCalendarOptions) {
          fileData.FullCalendarOptions.locale = 'id';
        }

        //Set file configuration on duplicate properties (to prevent circular deps):
        this.sharedFunctions.mainSettings = fileData;
        this.sharedProp.mainSettings = fileData;
        this.fileSettings.mainSettings = fileData;

        return this.i18n.loadTranslations(lang).pipe(tap(() => {
          this.document.documentElement.lang = this.i18n.language;
        }));
      })
    );

    // Return promise so APP_INITIALIZER waits for both settings and translations to finish:
    return () => obsInit.toPromise() as Promise<void>;
  }
}
