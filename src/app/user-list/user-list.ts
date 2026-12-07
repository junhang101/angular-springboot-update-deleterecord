import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  signal,
  ElementRef,
  ViewChild,
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  LucideRefreshCw,
  LucidePlus,
  LucideUsers,
  LucideCircleCheck,
  LucideCircleAlert,
} from '@lucide/angular';

import { UserService, UpdateUserRequest } from '../user.service';
import { User } from '../models/user';
import { AddUser } from '../add-user/add-user';

@Component({
  imports: [
    FormsModule,
    AddUser,
    LucideRefreshCw,
    LucidePlus,
    LucideUsers,
    LucideCircleCheck,
    LucideCircleAlert,
  ],
  selector: 'app-user-list',
  styleUrl: './user-list.css',
  templateUrl: './user-list.html',
})
export class UserList implements OnInit, AfterViewInit, OnDestroy {
  users = signal<User[]>([]);
  loading = signal<boolean>(false);
  errorMessage = signal<string>('');
  showAddUser = signal<boolean>(false);
  successMessage = signal<string>('');
  // Custom success popup for Update and Delete
  showSuccessPopup = signal<boolean>(false);
  successPopupTitle = signal<string>('');
  successPopupMessage = signal<string>('');
  // Custom delete confirmation popup
  showDeleteConfirmPopup = signal<boolean>(false);
  selectedUser = signal<User | null>(null);

  // Inline editing
  editingUserId = signal<number | null>(null);

  // Email verification status (read-only)
  editingEmailVerified = signal<boolean>(false);

  editForm: UpdateUserRequest = {
    firstName: '',
    lastName: '',
    email: '',
    affiliation: '',
    category: '',
    country: '',
    orcid: '',
  };

  @ViewChild('pageTop') pageTop!: ElementRef;
  @ViewChild('editUserSection')
  editUserSection?: ElementRef<HTMLElement>;
  @ViewChild('addUserButton') addUserButton!: ElementRef;

  private observer?: IntersectionObserver;

  showFloatingButton = signal<boolean>(false);

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.refreshUsers();
  }

  // GET: Retrieve all users
  refreshUsers(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);

        console.log('Users received:', data);
        console.log('Number of users:', data.length);
      },
      error: (error) => {
        console.error('Error fetching users:', error);
        this.errorMessage.set('Unable to load users. Please try again.');
        this.loading.set(false);
      },
    });
  }

  // Open Add User modal
  openAddUser(): void {
    this.showAddUser.set(true);
  }

  // Close Add User modal
  closeAddUser(): void {
    this.showAddUser.set(false);
    this.scrollToTop();
  }

  // Handle successful user registration
  onUserAdded(): void {
    this.closeAddUser();

    this.successPopupTitle.set('User Added Successfully!');
    this.successPopupMessage.set('The new user has been registered successfully.');

    this.showSuccessPopup.set(true);

    this.successMessage.set('');
    this.refreshUsers();
  }

  // Start editing a user
  onEdit(user: User): void {
    this.editingUserId.set(user.userId);

    this.editForm = {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      affiliation: user.affiliation,
      category: user.category,
      country: user.country,
      orcid: user.orcid ?? '',
    };

    this.editingEmailVerified.set(user.is_email_verified ?? false);

    this.successMessage.set('');
    this.errorMessage.set('');

    // Automatically scroll to the Edit User form
    setTimeout(() => {
      this.editUserSection?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 0);
  }

  // Cancel editing
  onCancelEdit(): void {
    this.editingUserId.set(null);
    this.editingEmailVerified.set(false);

    this.editForm = {
      firstName: '',
      lastName: '',
      email: '',
      affiliation: '',
      category: '',
      country: '',
      orcid: '',
    };

    // Return to the top of the page
    this.scrollToTop();
  }

  // PUT: Update an existing user
  onUpdate(): void {
    const userId = this.editingUserId();

    if (userId === null) {
      return;
    }

    if (
      !this.editForm.firstName?.trim() ||
      !this.editForm.lastName?.trim() ||
      !this.editForm.email?.trim() ||
      !this.editForm.country?.trim() ||
      !this.editForm.category
    ) {
      this.errorMessage.set('Please complete all required fields.');
      return;
    }

    const emailPattern = /^[^@ ]+@[^@ .]+\.[^@ ]+$/;

    if (!emailPattern.test(this.editForm.email.trim())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    const updatedUser: UpdateUserRequest = {
      firstName: this.editForm.firstName.trim(),
      lastName: this.editForm.lastName?.trim(),
      email: this.editForm.email.trim(),
      affiliation: this.editForm.affiliation?.trim(),
      category: this.editForm.category,
      country: this.editForm.country.trim(),
      orcid: this.editForm.orcid?.trim() || undefined,
    };

    this.errorMessage.set('');
    this.successMessage.set('');

    this.userService.updateUser(userId, updatedUser).subscribe({
      next: () => {
        this.successPopupTitle.set('User Updated Successfully!');
        this.successPopupMessage.set(
          `${updatedUser.firstName} ${updatedUser.lastName} has been updated successfully.`,
        );

        this.showSuccessPopup.set(true);

        this.onCancelEdit();
        this.refreshUsers();
      },
      error: (error) => {
        console.error('Error updating user:', error);

        this.errorMessage.set(error.error?.message || 'Unable to update user. Please try again.');
      },
    });
  }

  // Open custom delete confirmation popup
  onDelete(user: User): void {
    this.selectedUser.set(user);
    this.showDeleteConfirmPopup.set(true);
  }

  // Confirm and execute user deletion
  confirmDelete(): void {
    const user = this.selectedUser();

    if (!user) {
      return;
    }

    this.userService.deleteUser(user.userId).subscribe({
      next: () => {
        this.successPopupTitle.set('User Deleted Successfully!');
        this.successPopupMessage.set(
          `${user.firstName} ${user.lastName} has been deleted successfully.`,
        );

        this.showDeleteConfirmPopup.set(false);
        this.selectedUser.set(null);

        this.showSuccessPopup.set(true);

        this.refreshUsers();
      },
      error: (error) => {
        console.error('Error deleting user:', error);
        this.showDeleteConfirmPopup.set(false);
        this.selectedUser.set(null);
        this.errorMessage.set('Unable to delete user. Please try again.');
      },
    });
  }

  // Cancel user deletion
  cancelDelete(): void {
    this.showDeleteConfirmPopup.set(false);
    this.selectedUser.set(null);

    // Return to the top of the page
    this.scrollToTop();
  }

  // Close shared success popup
  closeSuccessPopup(): void {
    this.showSuccessPopup.set(false);
    this.successPopupTitle.set('');
    this.successPopupMessage.set('');

    this.scrollToTop();
  }

  // Scroll page to the top
  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(([entry]) => {
      this.showFloatingButton.set(!entry.isIntersecting);
    });

    this.observer.observe(this.addUserButton.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
