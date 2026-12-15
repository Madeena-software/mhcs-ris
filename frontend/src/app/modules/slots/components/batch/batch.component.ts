import { Component, OnInit } from '@angular/core';

//--------------------------------------------------------------------------------------------------------------------//
// IMPORTS:
//--------------------------------------------------------------------------------------------------------------------//
import { Router } from '@angular/router';                                               // Router
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';       // Reactive form handling tools
import { SharedPropertiesService } from '@shared/services/shared-properties.service';   // Shared Properties
import { SharedFunctionsService } from '@shared/services/shared-functions.service';     // Shared Functions
import { ApiClientService } from '@shared/services/api-client.service';                 // API Client Service
import { I18nService } from '@shared/services/i18n.service';                            // I18n Service
//--------------------------------------------------------------------------------------------------------------------//

@Component({
  selector: 'app-batch',
  templateUrl: './batch.component.html',
  styleUrls: ['./batch.component.css']
})
export class BatchComponent implements OnInit {
  //Set references objects:
  public availableServices: any;
  public availableModalities: any;
  public availableEquipments: any;

  //Min and max dates:
  public minDate: Date;
  public maxDate: Date;

  //Initialize days of week arrays to checkbox:
  public daysOfWeek: string[] = [ this.i18n.instant('SLOTS.BATCH.SUNDAY'), this.i18n.instant('SLOTS.BATCH.MONDAY'), this.i18n.instant('SLOTS.BATCH.TUESDAY'), this.i18n.instant('SLOTS.BATCH.WEDNESDAY'), this.i18n.instant('SLOTS.BATCH.THURSDAY'), this.i18n.instant('SLOTS.BATCH.FRIDAY'), this.i18n.instant('SLOTS.BATCH.SATURDAY') ];
  public selectedDays: boolean[] = [ false, false, false, false, false, false, false ];

  //Define Formgroup (Reactive form handling):
  public form!: FormGroup;

  //Define id and form_action variables (Activated Route):
  public _id: string = '';
  public form_action: any;

  //Set Reactive form:
  private setReactiveForm(fields: any): void{
    this.form = this.formBuilder.group(fields);
  }

  //Inject services, components and router to the constructor:
  constructor(
    public formBuilder: FormBuilder,
    private router: Router,
    public sharedProp: SharedPropertiesService,
    private sharedFunctions: SharedFunctionsService,
    private apiClient: ApiClientService,
    private i18n: I18nService
  ){
    //Set min and max dates (Datepicker):
    const dateRangeLimit = this.sharedFunctions.setDateRangeLimit(new Date()); //Today
    this.minDate = dateRangeLimit.minDate;
    this.maxDate = dateRangeLimit.maxDate;

    //Get Logged User Information:
    this.sharedProp.userLogged = this.sharedFunctions.getUserInfo();

    //Set action properties:
    sharedProp.actionSetter({
      content_title : this.i18n.instant('SLOTS.BATCH.TITLE'),
      content_icon  : 'content_copy',
      add_button    : false,
      filters_form  : false,
    });

    //Set element:
    sharedProp.elementSetter('slots');

    //Set Reactive Form (First time):
    this.setReactiveForm({
      domain            : ['', [Validators.required]],
      fk_equipment      : new FormControl({ value: '', disabled: true }, Validators.required),
      range_start       : ['', [Validators.required]],
      range_end         : ['', [Validators.required]],
      day               : this.formBuilder.array(Object.keys(this.daysOfWeek).map(key => false), Validators.required),
      start             : ['', [Validators.required]],
      end               : ['', [Validators.required]],
      urgency           : ['false']
    });
  }

  ngOnInit(): void {
    //Find references:
    this.findReferences();
  }

  onCheckDay(event: any, key: number){
    //Set current check into selectedDays array:
    this.selectedDays[key] = event.checked;

    //Send data to FormControl:
    this.form.controls['day'].setValue(this.selectedDays);
  }

  onChangeService(domain: string): void{
    this.availableEquipments = [];
    this.form.get('fk_equipment')?.setValue('');
    this.form.get('fk_equipment')?.disable();

    const [organization, branch, serviceId] = domain.split('.');
    const service = this.availableServices.find((item: any) => item._id === serviceId);
    if(service){ this.findEquipment(service.fk_equipments, organization, branch); }
  }

  findEquipment(equipmentIds: string[], organization: string, branch?: string): void{
    if(!equipmentIds?.length){ return; }

    const selectedDomain = this.form.get('domain')?.value;
    const params = {
      'filter[and][fk_organization]': organization,
      ...(equipmentIds.length > 1 ? { 'filter[and][status]': true } : {}),
      ...(branch ? { 'filter[and][fk_branch]': branch } : {}),
      ...(equipmentIds.length === 1
        ? { 'filter[and][_id]': equipmentIds[0] }
        : { 'filter[in][_id]': equipmentIds })
    };

    this.sharedFunctions.find('equipments', params, (res) => {
      if(this.form.get('domain')?.value !== selectedDomain || !res.data){ return; }
      this.availableEquipments = branch ? res.data : res.data.filter((item: any) => !item.fk_branch);
      if(this.availableEquipments.length){ this.form.get('fk_equipment')?.enable(); }
    });
  }

  onSubmit(){
    //Validate fields:
    if(this.form.valid && this.form.get('fk_equipment')?.enabled){

      //Check that the days are not all false:
      if(this.form.value.day.includes(true)){
        //Data normalization - Domain:
        const domain = this.form.value.domain.split('.');
        this.form.value.domain = {
          organization  : domain[0],
          ...(domain[1] ? { branch: domain[1] } : {}),
          service       : domain[2]
        }

        //Data normalization - Booleans types (mat-option cases):
        if(typeof this.form.value.urgency != "boolean"){ this.form.value.urgency = this.form.value.urgency.toLowerCase() == 'true' ? true : false; }

        //Data normalization - Dates types:
        this.form.value.range_start = this.sharedFunctions.setDatetimeFormat(this.form.value.range_start);
        this.form.value.range_end = this.sharedFunctions.setDatetimeFormat(this.form.value.range_end);

        //Save data:
        //Create observable obsSave:
        const obsSave = this.apiClient.sendRequest('POST', 'slots/batch/insert', this.form.value);

        //Observe content (Subscribe):
        obsSave.subscribe({
          next: res => {
            this.sharedFunctions.response = res;

            //Response the form according to the result:
            this.sharedFunctions.formResponder(res, this.sharedProp.element, this.router);
          },
          error: res => {
            //Send snakbar message:
            if(res.error.message){
              //Check validate errors:
              if(res.error.validate_errors){
                this.sharedFunctions.sendMessage(res.error.message + ' ' + res.error.validate_errors);
              } else {
                //Send other errors:
                this.sharedFunctions.sendMessage(res.error.message);
              }
            } else {
              this.sharedFunctions.sendMessage(this.i18n.instant('SLOTS.BATCH.ERROR_BACKEND_NO_RESPONSE'));
            }
          }
        });
      } else {
        this.sharedFunctions.sendMessage(this.i18n.instant('SLOTS.BATCH.ERROR_SELECT_DAY'))
      }
    }
  }

  onCancel(){
    //Redirect to the list:
    this.sharedFunctions.gotoList(this.sharedProp.element, this.router);
  }

  findReferences(){
    //Initialize params:
    let params: any = { 'filter[status]': true };

    //Find services:
    this.sharedFunctions.find('services', params, (res) => {
      this.availableServices = res.data;
    });
  }
}
