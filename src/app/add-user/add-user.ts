import { Component, Output, EventEmitter, OnDestroy, signal } from '@angular/core';

import { FormsModule } from '@angular/forms';

import { LucideX, LucideEye, LucideEyeOff, LucideCircleAlert } from '@lucide/angular';

import { UserService, CreateUserRequest } from '../user.service';

@Component({
  selector: 'app-add-user',
  imports: [FormsModule, LucideX, LucideEye, LucideEyeOff, LucideCircleAlert],
  templateUrl: './add-user.html',
  styleUrl: './add-user.css',
})
export class AddUser implements OnDestroy {
  @Output() close = new EventEmitter<void>();
  @Output() userAdded = new EventEmitter<void>();

  private previousBodyOverflow = '';

  newUser = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    affiliation: '',
    category: '',
    country: '',
    orcid: '',
  };

  // Angular Signals
  isSubmitting = signal(false);
  errorMessage = signal('');
  showValidation = signal(false);

  showPassword = false;

  constructor(private userService: UserService) {
    this.previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  // Restore background scrolling when popup closes
  ngOnDestroy(): void {
    document.body.style.overflow = this.previousBodyOverflow;
  }

  onSubmit(): void {
    this.showValidation.set(true);

    if (this.isSubmitting()) {
      return;
    }

    // Check required fields
    if (
      !this.newUser.firstName.trim() ||
      !this.newUser.lastName.trim() ||
      !this.newUser.email.trim() ||
      !this.newUser.password ||
      !this.newUser.affiliation.trim() ||
      !this.newUser.category ||
      !this.newUser.country.trim()
    ) {
      return;
    }

    // Validate email format
    const emailPattern = /^[^@ ]+@[^@ .]+\.[^@ ]+$/;

    if (!emailPattern.test(this.newUser.email.trim())) {
      return;
    }

    // Validate password length
    if (this.newUser.password.length < 4) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');

    const userData: CreateUserRequest = {
      firstName: this.newUser.firstName.trim(),
      lastName: this.newUser.lastName.trim(),
      email: this.newUser.email.trim(),
      password_hash: this.newUser.password,
      affiliation: this.newUser.affiliation.trim(),
      category: this.newUser.category,
      country: this.newUser.country.trim(),
      orcid: this.newUser.orcid.trim() || undefined,
    };

    this.userService.createUser(userData).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.userAdded.emit();
      },

      error: (error) => {
        console.error('Error creating user:', error);

        this.errorMessage.set(error.error?.message || 'Unable to create user. Please try again.');

        this.isSubmitting.set(false);
      },
    });
  }
}
