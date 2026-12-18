import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, Validators, NonNullableFormBuilder } from '@angular/forms';
import { IUsers } from '../../../interfaces/IUsers';
import { TypedForm } from '../../../interfaces/typed-form.type';
import { HoverBoldDirective } from '../../directives/hover-bold.directive';
import { AnimatedGradientBorderDirective, GradientBorderConfig } from '../../directives/animated-gradient-border.directive';

type CreateUserFormModel = Omit<IUsers, 'id'>;

@Component({
  selector: 'app-user-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HoverBoldDirective, AnimatedGradientBorderDirective],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.scss',
})
export class UserCreateComponent {

  readonly inputGradientConfig: GradientBorderConfig = {
    delay: 800,
    colors: ['#10b981', '#3b82f6', '#8b5cf6'],
    thickness: '2px',
  };

  private readonly fb: NonNullableFormBuilder = inject(NonNullableFormBuilder);

  @Output() create: EventEmitter<IUsers> = new EventEmitter<IUsers>();

  readonly userForm: FormGroup<TypedForm<CreateUserFormModel>> = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(25)]],
    website: ['', [Validators.maxLength(100)]],

    address: this.fb.group({
      city: ['', [Validators.required, Validators.maxLength(50)]],
      street: ['', [Validators.required, Validators.maxLength(100)]],
      suite: ['', [Validators.maxLength(50)]],
      zipcode: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(10)]],
      
      geo: this.fb.group({
        lat: ['', [Validators.required]],
        lng: ['', [Validators.required]]
      })
    }),
    company: this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      catchPhrase: ['', [Validators.maxLength(200)]],
      bs: ['', [Validators.maxLength(100)]]
    })    
  });
  

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const newUser: IUsers = {
      id: Date.now(),
      ...this.userForm.getRawValue(),
    };

    this.create.emit(newUser);
    this.userForm.reset();
  }
}
