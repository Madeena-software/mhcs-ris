import { Component, OnInit } from '@angular/core';

//--------------------------------------------------------------------------------------------------------------------//
// IMPORTS:
//--------------------------------------------------------------------------------------------------------------------//
import { Router, ActivatedRoute } from '@angular/router';                               // Router and Activated Route Interface (To get information about the routes)
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';       // Reactive form handling tools
import { SharedPropertiesService } from '@shared/services/shared-properties.service';   // Shared Properties
import { SharedFunctionsService } from '@shared/services/shared-functions.service';     // Shared Functions
import { I18nService } from '@shared/services/i18n.service';                            // I18n Service
//--------------------------------------------------------------------------------------------------------------------//

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styleUrls: ['./form.component.css']
})
export class FormComponent implements OnInit {
  //Set references objects:
  public availableOrganizations: any;
  public availableBranches: any[] | undefined;
  public organizationBranches: any[] = [];
  public availableModalities: any;

  public availableEquipments: any;

  //Initialize selected modalities array:
  private selectedModalities: string[] = [];
  private selectedEquipments: any = {};

  //Define Formgroup (Reactive form handling):
  public form!: FormGroup;

  //Define id and form_action variables (Activated Route):
  public _id: string = '';
  private keysWithValues: Array<string> = [];
  public form_action: any;

  //Set Reactive form:
  private setReactiveForm(fields: any): void{
    this.form = this.formBuilder.group(fields);
  }

  //Inject services, components and router to the constructor:
  constructor(
    public formBuilder: FormBuilder,
    private router: Router,
    private objRoute: ActivatedRoute,
    public sharedProp: SharedPropertiesService,
    private sharedFunctions: SharedFunctionsService,
    private i18n: I18nService
  ){
    //Get Logged User Information:
    this.sharedProp.userLogged = this.sharedFunctions.getUserInfo();

    //Set action properties:
    sharedProp.actionSetter({
      content_title : this.i18n.instant('SERVICES.FORM.TITLE'),
      content_icon  : 'health_and_safety',
      add_button    : false,
      filters_form  : false,
    });

    //Set element:
    sharedProp.elementSetter('services');

    //Set Reactive Form (First time):
    this.setReactiveForm({
      fk_organization : ['', Validators.required],
      fk_branch       : [''],
      name            : [ '', [Validators.required] ],
      fk_equipments   : new FormControl({ value: '', disabled: true }, Validators.required),
      fk_modality     : new FormControl({ value: '', disabled: true }, Validators.required),
      status          : [ 'true' ]
    });
  }

  ngOnInit(): void {
    //Find references:
    this.findReferences();

    //Extract sent data (Parameters by routing):
    this.form_action = this.objRoute.snapshot.params['action'];

    //Get data from the DB (Only in case that form_action == update):
    if(this.form_action == 'update'){
      //Extract sent data (Parameters by routing):
      this._id = this.objRoute.snapshot.params['_id'];

      //Check if element is not empty:
      if(this._id != ''){
        //Request params:
        const params = { 'filter[_id]': this._id };

        //Find element to update:
        this.sharedFunctions.find(this.sharedProp.element, params, (res) => {

          //Check operation status:
          if(res.success === true){
            //Send data to the form:
            this.setReactiveForm({
              fk_organization : [res.data[0].fk_organization || '', Validators.required],
              fk_branch       : [res.data[0].fk_branch || ''],
              fk_modality     : [res.data[0].fk_modality || '', Validators.required],
              name            : res.data[0].name,
              fk_equipments   : [[], Validators.required],
              status          : [ `${res.data[0].status}` ] //Use back tip notation to convert string
            });

            //Send data to FormControl elements (Arrays - Mat-Select Multiple):
            this.form.controls['fk_equipments'].setValue(res.data[0].fk_equipments);

            this.refreshOrganizationBranches();
            this.findEquipment(res.data[0]);

            //Get property keys with values:
            this.keysWithValues = this.sharedFunctions.getKeys(this.form.value, false, true);

          } else {
            //Return to the list with request error message:
            this.sharedFunctions.sendMessage(this.i18n.instant('SERVICES.FORM.EDIT_ERROR') + res.message);
            this.router.navigate(['/' + this.sharedProp.element + '/list']);
          }
        });
      }
    }
  }

  onChangeOrganization(): void{
    this.form.get('fk_branch')?.setValue('');
    this.refreshOrganizationBranches();
    this.onChangeBranch();
  }

  onChangeBranch(): void{
    this.resetEquipmentsAndModality();
    this.findEquipment();
  }

  findEquipment(updateData?: any): void{
    const organization = this.form.get('fk_organization')?.value;
    const branch = this.form.get('fk_branch')?.value;
    if(!organization || (!branch && (!this.availableBranches || this.organizationBranches.length))){ return; }

    const params = {
      'filter[status]': true,
      'filter[fk_organization]': organization,
      ...(branch ? { 'filter[fk_branch]': branch } : {})
    };

    this.sharedFunctions.find('equipments', params, (res) => {
      if(this.form.get('fk_organization')?.value !== organization || this.form.get('fk_branch')?.value !== branch){ return; }
      if(res.data){
        this.availableEquipments = branch ? res.data : res.data.filter((equipment: any) => !equipment.fk_branch);
        this.form.get('fk_equipments')?.enable();

        if(updateData){ this.findModalities(updateData); }
      }
    });
  }

  async addModalities(selected: any, equipment:string, modalities: string[]) {
    //Check if option is selected or unselected:
    if(selected){
      //Add selected equipment:
      this.selectedEquipments[equipment] = modalities;
    } else {
      //Remove unselected equipment:
      delete this.selectedEquipments[equipment];
    }

    //Clear selected modalities array:
    this.selectedModalities = [];

    //Loop into selected equipments (await foreach):
    await Promise.all(Object.keys(this.selectedEquipments).map((key) => {
      //Merge the below arrays and remove duplicates in the resulting array
      this.selectedModalities = this.selectedModalities.concat(this.selectedEquipments[key].filter((item: any) => this.selectedModalities.indexOf(item) < 0));
    }));
  }

  onChangeEquipment(): void {
    const selectedModalities = this.selectedModalities;
    if(selectedModalities.length === 0){
      this.availableModalities = [];
      this.form.get('fk_modality')?.setValue('');
      this.form.get('fk_modality')?.disable();
      return;
    }

    //Find corresponding modalities:
    let paramsModalities: any = {};
    if(this.selectedModalities.length == 1){
      paramsModalities = { 'filter[and][_id]' : this.selectedModalities };
    } else {
      paramsModalities = { 'filter[in][_id]' : this.selectedModalities };
    }

    //Find modalities:
    this.sharedFunctions.find('modalities', paramsModalities, (resModalities) => {
      if(this.selectedModalities !== selectedModalities){ return; }
      //Check data:
      if(resModalities.data){
        //Set available modalities:
        this.availableModalities = resModalities.data;

        //Enable modality input:
        this.form.controls['fk_modality'].enable();
      }
    });
  }

  onSubmit(){
    //Validate fields:
    if(this.availableBranches && this.form.valid && this.form.get('fk_modality')?.enabled && this.form.get('fk_equipments')?.enabled){
      //Data normalization - Booleans types (mat-option cases):
      if(typeof this.form.value.status != "boolean"){ this.form.value.status = this.form.value.status.toLowerCase() == 'true' ? true : false; }

      //Save data:
      this.sharedFunctions.save(this.form_action, this.sharedProp.element, this._id, this.form.value, this.keysWithValues, (res) => {
        //Response the form according to the result:
        this.sharedFunctions.formResponder(res, this.sharedProp.element, this.router);
      });
    }
  }

  onCancel(){
    //Redirect to the list:
    this.sharedFunctions.gotoList(this.sharedProp.element, this.router);
  }

  findReferences(){
    //Initialize params:
    let params: any;

    //Switch params:
    switch(this.objRoute.snapshot.params['action']){
      case 'insert':
        params = { 'filter[status]': true };
        break;

      case 'update':
        params = {};
        break;
    }

    //Find organizations:
    this.sharedFunctions.find('organizations', params, (res) => {
      this.availableOrganizations = res.data;
    });

    //Include inactive branches when deciding whether a branch is required.
    this.sharedFunctions.find('branches', {}, (res) => {
      this.availableBranches = res.data;
      this.refreshOrganizationBranches();
      if(this.form_action === 'update' && !this.form.get('fk_branch')?.value){
        this.findEquipment({ fk_equipments: this.form.get('fk_equipments')?.value });
      } else if(this.form_action === 'insert'){
        this.findEquipment();
      }
    });
  }

  refreshOrganizationBranches(): void{
    const organization = this.form.get('fk_organization')?.value;
    this.organizationBranches = (this.availableBranches || []).filter(branch => branch.fk_organization === organization);
    const branchControl = this.form.get('fk_branch');
    branchControl?.setValidators(this.organizationBranches.length ? Validators.required : null);
    branchControl?.updateValueAndValidity();
  }

  resetEquipmentsAndModality(){
    //Clear selected equipments and modalities:
    this.selectedEquipments = {};
    this.selectedModalities = [];
    this.availableModalities = [];
    this.availableEquipments = [];
    this.form.get('fk_equipments')?.disable();

    //Clear values and disable modality input until new equipments are selected:
    this.form.get('fk_equipments')?.setValue([]);
    this.form.get('fk_modality')?.setValue('');
    this.form.get('fk_modality')?.disable();
  }

  //Find modalities only update case:
  async findModalities(updateData: any){
    //Loop into selected equipments:
    await Promise.all(Object.keys(this.availableEquipments).map((key) => {
      //Check if selected equipments (update data) is included in available equipments:
      if(updateData.fk_equipments.includes(this.availableEquipments[key]._id)){

        //Merge the below arrays and remove duplicates in the resulting array
        this.selectedModalities = this.selectedModalities.concat(this.availableEquipments[key].fk_modalities.filter((item: any) => this.selectedModalities.indexOf(item) < 0));
      }
    }));

    //Find modalities with "selectedModalities" and enable input:
    this.onChangeEquipment();
  }
}
