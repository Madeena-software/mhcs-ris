import { NgModule } from '@angular/core';

import { MatGridListModule } from '@angular/material/grid-list';
import { FlexLayoutModule } from '@angular/flex-layout';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { I18nService } from '@shared/services/i18n.service';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

const MatModules = [
  MatGridListModule,
  FlexLayoutModule,
  MatToolbarModule,
  MatMenuModule,
  MatSidenavModule,
  MatListModule,
  MatIconModule,
  MatFormFieldModule,
  MatButtonModule,
  MatInputModule,
  MatSelectModule,
  MatRadioModule,
  MatCheckboxModule,
  MatNativeDateModule,
  MatDatepickerModule,
  MatSlideToggleModule,
  MatDividerModule,
  MatTableModule,
  MatSortModule,
  MatTooltipModule,
  MatCardModule,
  MatSnackBarModule,
  MatChipsModule,
  MatAutocompleteModule,
  MatDialogModule,
  MatTabsModule,
  MatExpansionModule,
  MatProgressSpinnerModule
];

@NgModule({
  imports: [...MatModules],
  exports: [...MatModules],
  providers: [
    {
      provide: MatDatepickerIntl,
      useFactory: (i18n: I18nService) => {
        const labels = new MatDatepickerIntl();
        if (i18n.language === 'id') {
          Object.assign(labels, {
            calendarLabel: 'Kalender',
            openCalendarLabel: 'Buka kalender',
            closeCalendarLabel: 'Tutup kalender',
            prevMonthLabel: 'Bulan sebelumnya',
            nextMonthLabel: 'Bulan berikutnya',
            prevYearLabel: 'Tahun sebelumnya',
            nextYearLabel: 'Tahun berikutnya',
            prevMultiYearLabel: 'Rentang tahun sebelumnya',
            nextMultiYearLabel: 'Rentang tahun berikutnya',
            switchToMonthViewLabel: 'Pilih tanggal',
            switchToMultiYearViewLabel: 'Pilih bulan dan tahun'
          });
          labels.formatYearRange = (start, end) => `${start}–${end}`;
        }
        return labels;
      },
      deps: [I18nService]
    }
  ]
})
export class SharedMaterialModule {}
