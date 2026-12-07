# Angular Spring Boot – Update and Delete Records

## 1. Project Overview

This project is an extension of the original `angular-springboot-tutorial`.

The original project focused on integrating Angular with Spring Boot to retrieve and register users. This updated project extends the application by implementing additional CRUD (Create, Read, Update, Delete) functionality.

The application allows administrators to manage user records through an Angular frontend connected to a Spring Boot REST API and PostgreSQL database.

This repository documents the updated implementation, including the modified source code, explanations, configurations, and development process.

## 2. Project Objectives

- Integrate Angular with Spring Boot.
- Retrieve user records from a PostgreSQL database.
- Register new users.
- Update existing user information.
- Delete existing user records.
- Implement RESTful API communication.
- Improve user interaction through custom notifications and confirmation popups.
- Practise frontend and backend integration.

## 3. Technologies Used

### Frontend

- Angular
- TypeScript
- HTML5
- CSS3
- Angular Signals
- Angular FormsModule
- Angular HttpClient
- RxJS
- Lucide Angular Icons

### Backend

- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Jakarta Validation
- BCrypt Password Encoder

### Database

- PostgreSQL

### Development Tools

- Visual Studio Code
- IntelliJ IDEA
- Git
- GitHub

---

# 4. Project Architecture

The application consists of three main components:

1. **Angular Frontend** – Provides the user interface and handles user interactions.
2. **Spring Boot Backend** – Provides REST API endpoints and processes user management requests.
3. **PostgreSQL Database** – Stores user information.

### Application Communication

```text
Angular Frontend
      |
      | HTTP Requests
      |
      v
Spring Boot REST API
      |
      | JPA / Hibernate
      |
      v
PostgreSQL Database
```

---

# 5. Frontend Implementation – Angular

This section contains the updated Angular source code.

## 5.1 User Service

**File:** `src/app/user.service.ts`

### Description

The User Service handles HTTP communication between the Angular frontend and Spring Boot backend.

The service supports retrieving, registering, updating, and deleting user records.

### Updated Code

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from './models/user';

export interface CreateUserRequest {
  email: string;
  password_hash: string;
  firstName: string;
  lastName?: string;
  affiliation?: string;
  country: string;
  category?: string;
  orcid?: string;
}

export interface UpdateUserRequest {
  email: string;
  firstName: string;
  lastName?: string;
  affiliation?: string;
  country: string;
  category?: string;
  orcid?: string;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = 'http://localhost:8080/users';

  constructor(private http: HttpClient) {}

  // GET: Retrieve all users
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  // POST: Create a new user
  createUser(userData: CreateUserRequest): Observable<User> {
    return this.http.post<User>(this.apiUrl, userData);
  }

  // PUT: Update an existing user
  updateUser(id: number, userData: UpdateUserRequest): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${id}`, userData);
  }

  // DELETE: Delete an existing user
  deleteUser(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, { responseType: 'text' });
  }
}
```

## 5.2 User Model

**File:** `src/app/models/user.ts`

### Description

The User model defines the structure and properties of user records used throughout the Angular application.

### Updated Code

```typescript
export interface User {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  affiliation: string;
  category: string;
  country: string;
  orcid?: string;
  is_email_verified?: boolean;
}
```

## 5.3 User List Component – TypeScript

**File:** `src/app/user-list/user-list.ts`

### Description

The User List component manages the main user management functionality.

Its responsibilities include:

- Retrieving and refreshing user records.
- Opening the Add User interface.
- Selecting users for editing.
- Submitting user updates.
- Handling user deletion.
- Managing success notifications.
- Managing delete confirmation.
- Handling loading and error states.
- Implementing automatic page scrolling.

### Updated Code

```typescript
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
```

## 5.4 User List Component – HTML

**File:** `src/app/user-list/user-list.html`

### Description

The HTML template defines the user management interface.

It includes:

- User list table.
- Add User button.
- Edit User form.
- Edit and Delete buttons.
- Success notification popup.
- Delete confirmation popup.
- Loading and error messages.

### Updated Code

```html

<div class="page-container" #pageTop>

  <!-- Page Header -->
  <header class="page-header">
    <div class="page-heading">
      <span class="page-eyebrow">ADMINISTRATION</span>
      <h1>User Management</h1>
      <p>Manage and monitor registered users in your system.</p>
    </div>

    <div class="header-actions">
      <button class="refresh-button" (click)="refreshUsers()">
        <svg lucideRefreshCw [size]="16" [strokeWidth]="2"></svg>
        Refresh
      </button>

      <button #addUserButton class="add-user-button" (click)="openAddUser()">
        <svg lucidePlus [size]="18" [strokeWidth]="2.5"></svg>
        Add New User
      </button>
    </div>
  </header>

  <!-- Success Notification -->
  @if (successMessage()) {
    <div class="success-message">
      <svg lucideCircleCheck [size]="19"></svg>
      <span>{{ successMessage() }}</span>
    </div>
  }

  <!-- Error Notification -->
  @if (errorMessage()) {
    <div class="error-message">
      <svg lucideCircleAlert [size]="19"></svg>
      <span>{{ errorMessage() }}</span>
    </div>
  }

  <!-- Statistics -->
  <section class="statistics-grid">
    <div class="summary-card">
      <div class="summary-icon">
        <svg lucideUsers [size]="26" [strokeWidth]="1.8"></svg>
      </div>

      <div class="summary-details">
        <p>Total Registered Users</p>
        <h2>{{ users().length }}</h2>
        <span>Users in database</span>
      </div>
    </div>
  </section>

  <!-- User Table -->
  <section class="table-card">

    <div class="table-header">
      <div>
        <h2>Registered Users</h2>
        <p>View all users registered in the system.</p>
      </div>

      <span class="record-count">
        {{ users().length }} records
      </span>
    </div>

    @if (loading()) {
      <div class="status-message">
        <span>Loading users...</span>
      </div>
    }

    <div class="table-wrapper">
      <table>
        <thead>
        <tr>
          <th>User ID</th>
          <th>Name</th>
          <th>Email Address</th>
          <th>Affiliation</th>
          <th>Category</th>
          <th>Country</th>
          <th>Actions</th>
        </tr>
        </thead>

        <tbody>
          @for (user of users(); track user.userId) {
            <tr>
              <td>
                <span class="user-id">#{{ user.userId }}</span>
              </td>

              <td>
                <div class="user-name">
                  {{ user.firstName }} {{ user.lastName }}
                </div>
              </td>

              <td class="email-cell">{{ user.email }}</td>

              <td>{{ user.affiliation || '—' }}</td>

              <td>
                <span class="category-badge"
                      [class.student]="user.category === 'student'"
                      [class.academic]="user.category === 'academic'"
                      [class.staff]="user.category === 'staff'"
                      [class.other]="user.category === 'other'">
                  {{ user.category || 'Unassigned' }}
                </span>
              </td>

              <td>{{ user.country }}</td>

              <td>
                <div class="action-buttons">
                  <button
                    type="button"
                    class="edit-button"
                    (click)="onEdit(user)">
                    Edit
                  </button>

                  <button
                    type="button"
                    class="delete-button"
                    (click)="onDelete(user)">
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          } @empty {
            @if (!loading()) {
              <tr>
                <td colspan="7" class="empty-message">
                  <div class="empty-icon">
                    <svg lucideUsers [size]="32" [strokeWidth]="1.6"></svg>
                  </div>
                  <strong>No users found</strong>
                  <p>Registered users will appear here.</p>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    </div>

    <div class="table-footer">
      Showing {{ users().length }} registered users
    </div>

  </section>


  <!-- Edit User Form -->
  @if (editingUserId() !== null) {
    <section class="edit-card" #editUserSection>

      <div class="edit-header">
        <div>
          <span class="page-eyebrow">USER MANAGEMENT</span>
          <h2>Edit User</h2>
          <p>Update the selected user's information.</p>
        </div>

        <span class="user-id">
        User ID: #{{ editingUserId() }}
      </span>
      </div>

      <form (ngSubmit)="onUpdate()" #editUserForm="ngForm" novalidate>

        <div class="form-grid">

          <!-- First Name -->
          <div class="form-group">
            <label for="editFirstName">First Name *</label>
            <input
              id="editFirstName"
              type="text"
              name="firstName"
              [(ngModel)]="editForm.firstName"
              required>
          </div>

          <!-- Last Name -->
          <div class="form-group">
            <label for="editLastName">Last Name *</label>
            <input
              id="editLastName"
              type="text"
              name="lastName"
              [(ngModel)]="editForm.lastName"
              required>
          </div>

          <!-- Email -->
          <div class="form-group full-width">
            <label for="editEmail">Email Address *</label>
            <input
              id="editEmail"
              type="email"
              name="email"
              [(ngModel)]="editForm.email"
              required>
          </div>

          <!-- Affiliation -->
          <div class="form-group">
            <label for="editAffiliation">Affiliation</label>
            <input
              id="editAffiliation"
              type="text"
              name="affiliation"
              [(ngModel)]="editForm.affiliation">
          </div>

          <!-- Category -->
          <div class="form-group">
            <label for="editCategory">Category *</label>
            <select
              id="editCategory"
              name="category"
              [(ngModel)]="editForm.category"
              required>
              <option value="" disabled>Select category</option>
              <option value="student">Student</option>
              <option value="academic">Academic</option>
              <option value="staff">Staff</option>
              <option value="other">Other</option>
            </select>
          </div>

          <!-- Country -->
          <div class="form-group full-width">
            <label for="editCountry">Country *</label>
            <input
              id="editCountry"
              type="text"
              name="country"
              [(ngModel)]="editForm.country"
              required>
          </div>

          <!-- ORCID -->
          <div class="form-group full-width">
            <label for="editOrcid">
              ORCID <small>(Optional)</small>
            </label>

            <input
              id="editOrcid"
              type="text"
              name="orcid"
              [(ngModel)]="editForm.orcid"
              placeholder="Enter ORCID (e.g. 0000-0002-1825-0097)">

            <small class="field-hint">
              You can update or remove the ORCID identifier.
            </small>
          </div>

          <!-- Email Verification Status (Read Only) -->
          <div class="form-group full-width">
            <label>Email Verification Status</label>

            <div class="verification-status">
              @if (editingEmailVerified()) {
                <span class="verified-badge">Verified</span>
              } @else {
                <span class="unverified-badge">Not Verified</span>
              }
            </div>

            <small class="field-hint">
              This status can only be changed through the email verification process.
            </small>
          </div>

        </div>

        <!-- Edit Form Actions -->
        <div class="edit-actions">
          <button
            type="button"
            class="cancel-button"
            (click)="onCancelEdit()">
            Cancel
          </button>

          <button
            type="submit"
            class="save-button">
            Save Changes
          </button>
        </div>

      </form>

    </section>
  }


  <!-- Footer -->
  <footer>
    <span>Angular Frontend</span>
    <span class="footer-separator">·</span>
    <span>Spring Boot REST API</span>
    <span class="footer-separator">·</span>
    <span>PostgreSQL Database</span>
  </footer>

  <!-- Add User Modal -->
  @if (showAddUser()) {
    <app-add-user
      (close)="closeAddUser()"
      (userAdded)="onUserAdded()">
    </app-add-user>
  }

  <!-- Floating Add User Button -->
  @if (showFloatingButton() && !showAddUser()) {
    <button
      class="floating-add-button"
      (click)="openAddUser()"
      aria-label="Add new user"
      title="Add New User">
      <svg lucidePlus [size]="24" [strokeWidth]="2.5"></svg>
    </button>
  }

  <!-- Shared Success Popup for Add, Update and Delete -->
  @if (showSuccessPopup()) {
    <div class="popup-overlay">
      <div
        class="success-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="successPopupTitle"
      >
        <div class="success-popup-icon">
          <svg lucideCircleCheck [size]="34" [strokeWidth]="2"></svg>
        </div>

        <h2 id="successPopupTitle">
          {{ successPopupTitle() }}
        </h2>

        <p>
          {{ successPopupMessage() }}
        </p>

        <button
          type="button"
          class="success-popup-button"
          (click)="closeSuccessPopup()"
        >
          OK
        </button>
      </div>
    </div>
  }


  <!-- Custom Delete Confirmation Popup -->
  @if (showDeleteConfirmPopup()) {
    <div class="popup-overlay">
      <div
        class="success-popup delete-confirm-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deletePopupTitle"
      >
        <div class="delete-popup-icon">
          <svg lucideCircleAlert [size]="34" [strokeWidth]="2"></svg>
        </div>

        <h2 id="deletePopupTitle">Confirm User Deletion</h2>

        <p>
          Are you sure you want to delete
          <strong>
            {{ selectedUser()?.firstName }}
            {{ selectedUser()?.lastName }}
          </strong>?
          This action cannot be undone.
        </p>

        <div class="delete-popup-actions">
          <button
            type="button"
            class="cancel-delete-button"
            (click)="cancelDelete()"
          >
            Cancel
          </button>

          <button
            type="button"
            class="confirm-delete-button"
            (click)="confirmDelete()"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  }


</div>
```

## 5.5 User List Component – CSS

**File:** `src/app/user-list/user-list.css`

### Description

The CSS file controls the appearance and layout of the user management interface.

The design uses a navy and blue colour theme with responsive layouts, custom buttons, popup animations, and form styling.

### Updated Code

```css

:host {
  display: block;
  min-height: 100vh;
  background: #f4f6fb;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

.page-container {
  max-width: 1500px;
  margin: 0 auto;
  padding: 42px 40px;
}

/* Page Header */

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  margin-bottom: 30px;
}

.page-eyebrow {
  display: inline-block;
  color: #1d63b8;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 10px;
}

.page-heading h1 {
  margin: 0 0 9px;
  color: #0f2942;
  font-size: 30px;
  font-weight: 700;
}

.page-heading p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
}

/* Header Buttons */

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.add-user-button,
.refresh-button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-user-button {
  background: #1d63b8;
  color: white;
  border: 1px solid #1d63b8;
  box-shadow: 0 3px 8px rgba(29, 99, 184, 0.16);
}

.add-user-button:hover {
  background: #174f91;
  transform: translateY(-1px);
}

.add-user-button span {
  font-size: 19px;
  line-height: 14px;
}

.refresh-button {
  background: white;
  color: #334155;
  border: 1px solid #dbe2ea;
}

.refresh-button:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.refresh-button span {
  font-size: 18px;
}

/* Statistics */

.statistics-grid {
  display: grid;
  grid-template-columns: minmax(240px, 350px);
  gap: 20px;
  margin-bottom: 25px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 18px;
  background: white;
  padding: 24px;
  border: 1px solid #e8edf3;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(15, 41, 66, 0.04);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(15, 41, 66, 0.07);
}

.summary-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 58px;
  height: 58px;
  flex-shrink: 0;
  background: #e8f1fd;
  border-radius: 12px;
  font-size: 27px;
}

.summary-details p {
  margin: 0 0 7px;
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
}

.summary-details h2 {
  margin: 0 0 5px;
  color: #0f2942;
  font-size: 30px;
  font-weight: 700;
}

.summary-details span {
  color: #94a3b8;
  font-size: 12px;
}

/* Notifications */

.success-message,
.error-message {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 14px 18px;
  margin-bottom: 22px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
  animation: fadeIn 0.3s ease-in-out;
}

.success-message {
  background: #ecfdf3;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.success-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 23px;
  height: 23px;
  background: #16a34a;
  color: white;
  border-radius: 50%;
  font-size: 14px;
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* User Table Card */

.table-card {
  background: white;
  border: 1px solid #e8edf3;
  border-radius: 12px;
  padding: 25px;
  box-shadow: 0 3px 12px rgba(15, 41, 66, 0.04);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.table-header h2 {
  margin: 0 0 7px;
  color: #0f2942;
  font-size: 19px;
}

.table-header p {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}

.record-count {
  padding: 7px 12px;
  background: #eff6ff;
  color: #1d63b8;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

/* Table */

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 13px;
}

thead {
  background: #f7f9fc;
}

th {
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 15px 14px;
  white-space: nowrap;
  border-bottom: 1px solid #e8edf3;
}

td {
  color: #475569;
  padding: 16px 14px;
  border-bottom: 1px solid #eef1f5;
  white-space: nowrap;
}

tbody tr {
  transition: background 0.15s ease;
}

tbody tr:hover {
  background: #f8fbff;
}

tbody tr:last-child td {
  border-bottom: none;
}

.user-id {
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.user-name {
  color: #0f2942;
  font-weight: 600;
}

.email-cell {
  color: #1d63b8;
}

/* Category Badges */

.category-badge {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  background: #f1f5f9;
  color: #475569;
}

.category-badge.student {
  background: #e0f2fe;
  color: #0369a1;
}

.category-badge.academic {
  background: #ede9fe;
  color: #6d28d9;
}

.category-badge.staff {
  background: #dcfce7;
  color: #15803d;
}

.category-badge.other {
  background: #fef3c7;
  color: #92400e;
}

/* Loading and Empty States */

.status-message {
  text-align: center;
  padding: 22px;
  color: #1d63b8;
  font-size: 14px;
}

.empty-message {
  text-align: center;
  padding: 45px 20px;
  color: #64748b;
  white-space: normal;
}

.empty-message strong {
  display: block;
  color: #334155;
  margin-top: 10px;
  font-size: 15px;
}

.empty-message p {
  margin: 7px 0 0;
  font-size: 13px;
}

.empty-icon {
  font-size: 32px;
}

/* Table Footer */

.table-footer {
  padding-top: 17px;
  margin-top: 5px;
  border-top: 1px solid #eef1f5;
  color: #94a3b8;
  font-size: 12px;
}

/* Page Footer */

footer {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 28px;
  color: #94a3b8;
  font-size: 12px;
}

.footer-separator {
  color: #cbd5e1;
}

/* Responsive Layout */

@media (max-width: 768px) {
  .page-container {
    padding: 28px 18px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-heading h1 {
    font-size: 25px;
  }

  .header-actions {
    width: 100%;
  }

  .add-user-button,
  .refresh-button {
    flex: 1;
  }

  .statistics-grid {
    grid-template-columns: 1fr;
  }

  .table-card {
    padding: 18px;
  }
}

@media (max-width: 480px) {
  .page-container {
    padding: 22px 12px;
  }

  .header-actions {
    flex-direction: column;
  }

  .add-user-button,
  .refresh-button {
    width: 100%;
  }

  .table-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .table-card {
    padding: 14px;
  }

  footer {
    flex-wrap: wrap;
    font-size: 11px;
  }
}

/* Center Category Column */
th:nth-child(5),
td:nth-child(5) {
  text-align: center;
  min-width: 140px;
}

/* Keep table layout natural */
table {
  table-layout: auto;
}

/* Floating Add User Button */

.floating-add-button {
  position: fixed;
  right: 35px;
  bottom: 30px;
  z-index: 900;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 56px;
  height: 56px;
  padding: 0;

  border: none;
  border-radius: 50%;

  background: #1d63b8;
  color: #ffffff;

  cursor: pointer;

  box-shadow: 0 5px 18px rgba(29, 99, 184, 0.28);
  transition: all 0.2s ease;
}

.floating-add-button:hover {
  background: #174f91;
  transform: translateY(-3px);
  box-shadow: 0 8px 22px rgba(29, 99, 184, 0.35);
}

@media (max-width: 600px) {
  .floating-add-button {
    right: 18px;
    bottom: 20px;
    width: 50px;
    height: 50px;
  }
}


/* =========================================
   EDIT USER FORM
========================================= */

.edit-card {
  margin-top: 25px;
  padding: 28px;
  background: #ffffff;
  border: 1px solid #e8edf3;
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(15, 41, 66, 0.05);
  animation: fadeIn 0.3s ease-in-out;
}

.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
  padding-bottom: 18px;
  border-bottom: 1px solid #eef1f5;
}

.edit-header h2 {
  margin: 0 0 7px;
  color: #0f2942;
  font-size: 20px;
}

.edit-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

/* Form Layout */

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}

.form-group label small {
  color: #94a3b8;
  font-weight: 400;
}

.form-group input,
.form-group select {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 13px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  background: #ffffff;
  color: #334155;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-group input:focus,
.form-group select:focus {
  border-color: #1d63b8;
  box-shadow: 0 0 0 3px rgba(29, 99, 184, 0.1);
}

.form-group input::placeholder {
  color: #a0aec0;
}

.field-hint {
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.5;
}

/* Email Verification Status */

.verification-status {
  display: flex;
  align-items: center;
  min-height: 38px;
}

.verified-badge,
.unverified-badge {
  display: inline-block;
  padding: 7px 13px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.verified-badge {
  background: #dcfce7;
  color: #15803d;
}

.unverified-badge {
  background: #fef3c7;
  color: #92400e;
}

/* Edit Form Buttons */

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #eef1f5;
}

.save-button,
.cancel-button,
.edit-button,
.delete-button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 10px 16px;
  border-radius: 7px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.save-button {
  background: #1d63b8;
  color: #ffffff;
  border: 1px solid #1d63b8;
}

.save-button:hover {
  background: #174f91;
}

.cancel-button {
  background: #ffffff;
  color: #475569;
  border: 1px solid #dbe2ea;
}

.cancel-button:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

/* Table Action Buttons */

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.edit-button {
  background: #eff6ff;
  color: #1d63b8;
  border: 1px solid #bfdbfe;
}

.edit-button:hover {
  background: #dbeafe;
}

.delete-button {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.delete-button:hover {
  background: #fee2e2;
}

/* Responsive Edit Form */

@media (max-width: 768px) {
  .edit-card {
    padding: 20px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-group.full-width {
    grid-column: auto;
  }
}

@media (max-width: 480px) {
  .edit-card {
    padding: 16px;
  }

  .edit-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .edit-actions {
    flex-direction: column-reverse;
  }

  .edit-actions button {
    width: 100%;
  }

  .action-buttons {
    flex-direction: column;
    align-items: stretch;
  }
}


/* Shared Success Popup */
.popup-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 41, 66, 0.55);
  backdrop-filter: blur(3px);
}

.success-popup {
  width: 100%;
  max-width: 420px;
  padding: 32px;
  border-radius: 18px;
  background: #ffffff;
  text-align: center;
  box-shadow: 0 20px 60px rgba(15, 41, 66, 0.22);
  animation: popup-appear 0.2s ease-out;
}

.success-popup-icon {
  width: 68px;
  height: 68px;
  margin: 0 auto 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #16a34a;
  background: #dcfce7;
}

.success-popup h2 {
  margin: 0 0 10px;
  color: #0f2942;
  font-size: 21px;
}

.success-popup p {
  margin: 0 0 24px;
  color: #64748b;
  line-height: 1.6;
}

.success-popup-button {
  width: 100%;
  border: 0;
  border-radius: 9px;
  padding: 12px 18px;
  color: #ffffff;
  background: #1d63b8;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.success-popup-button:hover {
  background: #174f94;
}

@keyframes popup-appear {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.98);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}


/* Delete Confirmation Popup */
.delete-confirm-popup {
  border: 1px solid #fee2e2;
}

.delete-popup-icon {
  width: 68px;
  height: 68px;
  margin: 0 auto 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #dc2626;
  background: #fee2e2;
}

.delete-confirm-popup h2 {
  color: #0f2942;
}

.delete-confirm-popup p {
  color: #64748b;
  line-height: 1.6;
}

.delete-confirm-popup p strong {
  color: #0f2942;
}

.delete-popup-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.cancel-delete-button,
.confirm-delete-button {
  flex: 1;
  border: none;
  border-radius: 9px;
  padding: 12px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.cancel-delete-button {
  color: #475569;
  background: #f1f5f9;
}

.cancel-delete-button:hover {
  background: #e2e8f0;
}

.confirm-delete-button {
  color: #ffffff;
  background: #dc2626;
}

.confirm-delete-button:hover {
  background: #b91c1c;
}

@media (max-width: 480px) {
  .delete-popup-actions {
    flex-direction: column;
  }
}
```

## 5.6 Add User Component

**Directory:** `src/app/add-user/`

### Description

The Add User component provides the registration form for creating new user records.

It communicates with the User Service to submit registration information to the Spring Boot backend.

### Updated Code

**TypeScript file:**

```typescript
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
```

**HTML file:**

```html

<div class="modal-overlay">
  <div class="modal-content">

    <!-- Modal Header -->
    <div class="modal-header">
      <div class="modal-heading">
        <span class="modal-eyebrow">USER MANAGEMENT</span>
        <h2>Add New User</h2>
        <p>Enter all the required details to register a new user.</p>
      </div>

      <button
        type="button"
        class="close-button"
        (click)="close.emit()"
        aria-label="Close dialog">
        <svg lucideX [size]="20" [strokeWidth]="2"></svg>
      </button>
    </div>

    <!-- User Form -->
    <form #userForm="ngForm" (ngSubmit)="onSubmit()" novalidate>

      <div class="form-grid">

        <!-- First Name -->
        <div class="form-group">
          <label for="firstName">First Name <span>*</span></label>
          <input
            id="firstName"
            type="text"
            name="firstName"
            [(ngModel)]="newUser.firstName"
            #firstName="ngModel"
            placeholder="Enter first name"
            required>

          @if (firstName.invalid && (firstName.touched || showValidation())) {
            <small class="validation-error">First name is required.</small>
          }
        </div>

        <!-- Last Name -->
        <div class="form-group">
          <label for="lastName">Last Name <span>*</span></label>
          <input
            id="lastName"
            type="text"
            name="lastName"
            [(ngModel)]="newUser.lastName"
            #lastName="ngModel"
            placeholder="Enter last name"
            required>

          @if (lastName.invalid && (lastName.touched || showValidation())) {
            <small class="validation-error">Last name is required.</small>
          }
        </div>


        <!-- Email -->
        <div class="form-group full-width">
          <label for="email">Email Address <span>*</span></label>

          <input
            id="email"
            type="email"
            name="email"
            [(ngModel)]="newUser.email"
            #email="ngModel"
            placeholder="Enter email address"
            required
            email
            pattern="^[^@ ]+@[^@ .]+\.[^@ ]+$">

          @if (email.invalid && (email.dirty || email.touched || showValidation())) {
            <small class="validation-error">
              @if (email.errors?.['required']) {
                Email address is required.
              } @else {
                Please enter a valid email address (e.g. name@gmail.com).
              }
            </small>
          }
        </div>

        <!-- Password -->
        <div class="form-group full-width">
          <label for="password">Password <span>*</span></label>

          <div class="password-input-wrapper">
            <input
              id="password"
              [type]="showPassword ? 'text' : 'password'"
              name="password"
              [(ngModel)]="newUser.password"
              #password="ngModel"
              placeholder="Enter password (minimum 4 characters)"
              required
              minlength="4">

            <button
              type="button"
              class="toggle-password-button"
              (click)="showPassword = !showPassword"
              [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'">

              @if (showPassword) {
                <svg lucideEyeOff [size]="20" [strokeWidth]="2"></svg>
              } @else {
                <svg lucideEye [size]="20" [strokeWidth]="2"></svg>
              }

            </button>
          </div>

          <small class="field-hint">
            Password must contain at least 4 characters.
          </small>

          @if (password.invalid && (password.touched || showValidation())) {
            <small class="validation-error">
              @if (password.errors?.['required']) {
                Password is required.
              } @else if (password.errors?.['minlength']) {
                Password must contain at least 4 characters.
              }
            </small>
          }
        </div>

        <!-- Affiliation -->
        <div class="form-group">
          <label for="affiliation">Affiliation <span>*</span></label>
          <input
            id="affiliation"
            type="text"
            name="affiliation"
            [(ngModel)]="newUser.affiliation"
            #affiliation="ngModel"
            placeholder="Enter affiliation"
            required>

          @if (affiliation.invalid && (affiliation.touched || showValidation())) {
            <small class="validation-error">Affiliation is required.</small>
          }
        </div>

        <!-- Category -->
        <div class="form-group">
          <label for="category">Category <span>*</span></label>
          <select
            id="category"
            name="category"
            [(ngModel)]="newUser.category"
            #category="ngModel"
            required>

            <option value="" disabled>Select category</option>
            <option value="student">Student</option>
            <option value="academic">Academic</option>
            <option value="staff">Staff</option>
            <option value="other">Other</option>
          </select>

          @if (category.invalid && (category.touched || showValidation())) {
            <small class="validation-error">Please select a category.</small>
          }
        </div>

        <!-- Country -->
        <div class="form-group full-width">
          <label for="country">Country <span>*</span></label>
          <input
            id="country"
            type="text"
            name="country"
            [(ngModel)]="newUser.country"
            #country="ngModel"
            placeholder="Enter country"
            required>

          @if (country.invalid && (country.touched || showValidation())) {
            <small class="validation-error">Country is required.</small>
          }
        </div>

        <!-- ORCID -->
        <div class="form-group full-width">
          <label for="orcid">ORCID <small>(Optional)</small></label>

          <input
            id="orcid"
            type="text"
            name="orcid"
            [(ngModel)]="newUser.orcid"
            placeholder="Enter ORCID (e.g. 0000-0002-1825-0097)">

          <small class="field-hint">
            Enter your 16-digit ORCID identifier if you have one.
          </small>
        </div>
      </div>

      <!-- Backend Error Notification -->
      @if (errorMessage()) {
        <div class="error-message">
          <svg lucideCircleAlert [size]="19" [strokeWidth]="2"></svg>
          <span>{{ errorMessage() }}</span>
        </div>
      }

      <!-- Modal Actions -->
      <div class="modal-actions">
        <button
          type="button"
          class="cancel-button"
          (click)="close.emit()">
          Cancel
        </button>

        <button
          type="submit"
          class="save-button"
          [disabled]="isSubmitting()">
          {{ isSubmitting() ? 'Saving...' : 'Save User' }}
        </button>
      </div>

    </form>

  </div>
</div>
```

**CSS file:**

```css

/* Modal Overlay */

.modal-overlay {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 10px;
  background: rgba(15, 41, 66, 0.58);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

/* Modal Container */

.modal-content {
  box-sizing: border-box;
  width: 100%;
  max-width: 680px;
  height: auto;
  min-height: min(650px, 96vh);
  max-height: 96vh;
  overflow-y: auto;
  padding: 32px 36px;
  background: #ffffff;
  border: 1px solid #e8edf3;
  border-radius: 14px;
  box-shadow: 0 15px 45px rgba(15, 41, 66, 0.18);
  animation: modalAppear 0.2s ease-out;
}

.modal-content * {
  box-sizing: border-box;
}

@keyframes modalAppear {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Header */

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding-bottom: 22px;
  margin-bottom: 25px;
  border-bottom: 1px solid #eef1f5;
}

.modal-eyebrow {
  display: block;
  margin-bottom: 8px;
  color: #1d63b8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.4px;
}

.modal-heading h2 {
  margin: 0 0 7px;
  color: #0f2942;
  font-size: 23px;
  font-weight: 700;
}

.modal-heading p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.5;
}

.close-button {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border: none;
  border-radius: 8px;
  background: #f1f5f9;
  color: #64748b;
  font-size: 24px;
  cursor: pointer;
}

.close-button:hover {
  background: #fee2e2;
  color: #dc2626;
}

/* Form Layout */

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.full-width {
  grid-column: 1 / -1;
}

/* Labels */

.form-group label {
  margin-bottom: 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 600;
}

.form-group label span {
  color: #dc2626;
}

/* All Input Fields */

.form-group input,
.form-group select {
  display: block;
  width: 100%;
  height: 44px;
  margin: 0;
  padding: 0 13px;
  border: 1px solid #dbe2ea;
  border-radius: 7px;
  background: #ffffff;
  color: #334155;
  font-family: Arial, sans-serif;
  font-size: 13px;
  box-shadow: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-group input::placeholder {
  color: #a0aaba;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #1d63b8;
  box-shadow: 0 0 0 3px rgba(29, 99, 184, 0.10);
}

/* Password Field */

.password-input-wrapper {
  position: relative;
  display: block;
  width: 100%;
}

.password-input-wrapper input {
  width: 100%;
  padding-right: 48px;
}

/* Hide the browser's built-in password reveal button */
.password-input-wrapper input::-ms-reveal,
.password-input-wrapper input::-ms-clear {
  display: none;
}

.toggle-password-button {
  position: absolute;
  top: 50%;
  right: 9px;
  transform: translateY(-50%);
  display: flex;
  justify-content: center;
  align-items: center;
  width: 30px;
  height: 30px;
  padding: 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #64748b;
  cursor: pointer;
}

.toggle-password-button:hover {
  background: #eff6ff;
  color: #1d63b8;
}

.field-hint {
  margin-top: 7px;
  color: #94a3b8;
  font-size: 11px;
}

/* Error Notification */

.error-message {
  display: flex;
  align-items: center;
  gap: 10px;

  margin-top: 20px;
  padding: 13px 15px;

  border: 1px solid #fecaca;
  border-radius: 8px;

  background: #fef2f2;
  color: #b91c1c;

  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
}

.error-message svg {
  flex-shrink: 0;
  color: #dc2626;
}

.error-message span {
  color: #b91c1c;
}

/* Footer Buttons */

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 11px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #eef1f5;
}

.cancel-button,
.save-button {
  min-width: 110px;
  height: 42px;
  padding: 0 18px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cancel-button {
  background: #ffffff;
  color: #475569;
  border-color: #dbe2ea;
}

.cancel-button:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.save-button {
  background: #1d63b8;
  color: #ffffff;
  border-color: #1d63b8;
  box-shadow: 0 3px 8px rgba(29, 99, 184, 0.14);
}

.save-button:hover:not(:disabled) {
  background: #174f91;
}

.save-button:disabled {
  background: #94a3b8;
  border-color: #94a3b8;
  cursor: not-allowed;
  box-shadow: none;
}

/* Responsive Layout */

@media (max-width: 600px) {
  .modal-overlay {
    padding: 12px;
  }

  .modal-content {
    min-height: 0;
    max-height: 94vh;
    padding: 22px 18px;
  }

  .modal-heading h2 {
    font-size: 21px;
  }

  .form-grid {
    grid-template-columns: 1fr;
    gap: 17px;
  }

  .full-width {
    grid-column: auto;
  }

  .cancel-button,
  .save-button {
    flex: 1;
  }
}

/* Field Validation Messages */

.validation-error {
  display: block;
  margin-top: 6px;
  color: #dc2626;
  font-size: 11px;
  line-height: 1.4;
}

.form-group input.ng-invalid.ng-touched,
.form-group select.ng-invalid.ng-touched {
  border-color: #dc2626;
}
```

---

# 6. Backend Implementation – Spring Boot

This section contains the updated Spring Boot source code.

## 6.1 User Controller

**File:** `src/main/java/my/junhang/userlistdemo/controller/UserController.java`

### Description

The User Controller handles incoming HTTP requests from the Angular frontend.

It provides REST API endpoints for retrieving, registering, updating, and deleting user records.

The controller communicates with the User Repository to perform database operations.

### Updated Code

```java
package my.junhang.userlistdemo.controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import my.junhang.userlistdemo.model.User;
import my.junhang.userlistdemo.repository.UserRepository;
import my.junhang.userlistdemo.dto.UserResponse;
import my.junhang.userlistdemo.exception.UserNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.data.domain.PageRequest;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository repo;
    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public UserController(UserRepository repo) {
        this.repo = repo;
    }

    // 1. READ all users (oldest first)
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return repo.findAll(Sort.by(Sort.Direction.ASC, "userId"))
                .stream()
                .map(UserResponse::new)
                .toList();
    }

    // 2. READ one user by ID
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        User user = repo.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found with ID " + id
                        ));

        return new UserResponse(user);
    }

    // 3. CREATE new user
    @PostMapping
    public ResponseEntity<?> createUser(@Valid @RequestBody User newUser) {

        // Check whether the email already exists
        if (repo.existsByEmail(newUser.getEmail())) {

            return ResponseEntity
                    .status(409)
                    .body(Map.of(
                            "message",
                            "This email address is already registered. Please use another email address."
                    ));
        }

        // Hash the password before saving
        String hashedPassword =
                passwordEncoder.encode(newUser.getPassword_hash());

        newUser.setPassword_hash(hashedPassword);

        // Save the new user
        User savedUser = repo.save(newUser);

        // Return user information without the password hash
        return ResponseEntity.ok(new UserResponse(savedUser));
    }


    // 4. UPDATE existing user
    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable Long id,
            @RequestBody User updatedUser) {

        User user = repo.findById(id)
                .orElseThrow(() ->
                        new UserNotFoundException(
                                "User not found with ID " + id
                        ));

        // Update profile information
        user.setEmail(updatedUser.getEmail());
        user.setFirstName(updatedUser.getFirstName());
        user.setLastName(updatedUser.getLastName());
        user.setCountry(updatedUser.getCountry());
        user.setCategory(updatedUser.getCategory());
        user.setAffiliation(updatedUser.getAffiliation());

        // Update ORCID
        user.setOrcid(updatedUser.getOrcid());
        user.setIs_email_verified(updatedUser.isIs_email_verified());

        // Preserve existing password and email verification status

        // Save the updated user
        User savedUser = repo.save(user);

        // Return user information without the password hash
        return new UserResponse(savedUser);
    }


    // 5. DELETE a user
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long id) {

        if (!repo.existsById(id)) {
            throw new UserNotFoundException(
                    "User not found with ID " + id
            );
        }

        repo.deleteById(id);

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "User deleted successfully with ID: " + id
                )
        );
    }


    @GetMapping("/page")
    public Page<UserResponse> getUsersPaged(
            @PageableDefault(
                    page = 0,
                    size = 5,
                    sort = "userId",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable) {

        return repo.findAll(normalizeSort(pageable))
                .map(UserResponse::new);
    }


    @GetMapping("/search")
    public Page<UserResponse> searchByCategory(
            @RequestParam String category,
            @PageableDefault(
                    page = 0,
                    size = 5,
                    sort = "userId",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable) {

        return repo.findByCategory(category, normalizeSort(pageable))
                .map(UserResponse::new);
    }


    private Pageable normalizeSort(Pageable pageable) {

        Sort mappedSort = Sort.by(
                pageable.getSort().stream().map(order -> {

                    String property = switch (order.getProperty()) {
                        case "user_id" -> "userId";
                        case "first_name" -> "firstName";
                        case "last_name" -> "lastName";
                        default -> order.getProperty();
                    };

                    return new Sort.Order(order.getDirection(), property);

                }).toList()
        );

        return PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                mappedSort
        );
    }
}
```

## 6.2 User Entity

**File:** `src/main/java/my/junhang/userlistdemo/model/User.java`

### Description

The User entity represents the user table in the PostgreSQL database.

It defines the properties and database mapping for user records.

### Updated Code

```java
package my.junhang.userlistdemo.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "`users`") // Backticks are required since 'user' is a reserved keyword
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    @Email(message = "Email should be valid")
    @NotBlank(message = "Email cannot be empty")
    private String email;

    @NotBlank(message = "Password cannot be empty")
    @Size(min = 4, message = "Password must be at least 4 characters")
    private String password_hash;

    @NotBlank(message = "First name cannot be empty")
    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private String affiliation;

    @NotBlank(message = "Country cannot be empty")
    private String country;

    @Pattern(regexp = "student|academic|staff|other", message = "Category must be one of: student, academic, staff, or other")
    private String category;

    private String orcid;
    private boolean is_email_verified;
    private LocalDateTime created_at;
    private LocalDateTime updated_at;

    // Getters and Setters
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword_hash() { return password_hash; }
    public void setPassword_hash(String password_hash) { this.password_hash = password_hash; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getAffiliation() { return affiliation; }
    public void setAffiliation(String affiliation) { this.affiliation = affiliation; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getOrcid() { return orcid; }
    public void setOrcid(String orcid) { this.orcid = orcid; }

    public boolean isIs_email_verified() { return is_email_verified; }
    public void setIs_email_verified(boolean is_email_verified) { this.is_email_verified = is_email_verified; }

    public LocalDateTime getCreated_at() { return created_at; }
    public void setCreated_at(LocalDateTime created_at) { this.created_at = created_at; }

    public LocalDateTime getUpdated_at() { return updated_at; }
    public void setUpdated_at(LocalDateTime updated_at) { this.updated_at = updated_at; }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        if (created_at == null) {
            created_at = now;
        }

        if (updated_at == null) {
            updated_at = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updated_at = LocalDateTime.now();
    }
}
```

## 6.3 User Repository

**File:** `src/main/java/my/junhang/userlistdemo/repository/UserRepository.java`

### Description

The User Repository provides database access through Spring Data JPA.

It supports retrieving, saving, updating, and deleting user records.

### Updated Code

```java

package my.junhang.userlistdemo.repository;

import my.junhang.userlistdemo.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Page<User> findByCategory(String category, Pageable pageable);

    // Check whether an email already exists
    boolean existsByEmail(String email);
}
```

## 6.4 User Response DTO

**File:** `src/main/java/my/junhang/userlistdemo/dto/UserResponse.java`

### Description

The UserResponse DTO defines the information returned to the frontend.

It helps control the user information exposed through the REST API.

### Updated Code

```java

package my.junhang.userlistdemo.dto;

import my.junhang.userlistdemo.model.User;
import java.time.LocalDateTime;

public class UserResponse {

    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String affiliation;
    private String country;
    private String category;
    private String orcid;
    private boolean is_email_verified;
    private LocalDateTime created_at;
    private LocalDateTime updated_at;

    // Constructor: Convert User entity into UserResponse DTO
    public UserResponse(User user) {
        this.userId = user.getUserId();
        this.email = user.getEmail();
        this.firstName = user.getFirstName();
        this.lastName = user.getLastName();
        this.affiliation = user.getAffiliation();
        this.country = user.getCountry();
        this.category = user.getCategory();
        this.orcid = user.getOrcid();
        this.is_email_verified = user.isIs_email_verified();
        this.created_at = user.getCreated_at();
        this.updated_at = user.getUpdated_at();
    }

    // Getters
    public Long getUserId() { return userId; }
    public String getEmail() { return email; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getAffiliation() { return affiliation; }
    public String getCountry() { return country; }
    public String getCategory() { return category; }
    public String getOrcid() { return orcid; }
    public boolean isIs_email_verified() { return is_email_verified; }
    public LocalDateTime getCreated_at() { return created_at; }
    public LocalDateTime getUpdated_at() { return updated_at; }
}
```

## 6.5 Exception Handling

**Directory:** `src/main/java/my/junhang/userlistdemo/exception/`

### Description

The exception-handling classes manage unsuccessful operations, such as requests involving user records that cannot be found.

### Updated Code

```java
package my.junhang.userlistdemo.exception;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // Handle validation errors
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> validationErrors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                validationErrors.put(
                        error.getField(),
                        error.getDefaultMessage()
                ));

        Map<String, Object> response = new HashMap<>();

        response.put("timestamp", LocalDateTime.now());
        response.put("status", 400);
        response.put("error", "Bad Request");
        response.put("messages", validationErrors);
        response.put("path", request.getRequestURI());

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }


    // Handle user not found errors (404 Not Found)
    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleUserNotFound(
            UserNotFoundException ex,
            HttpServletRequest request) {

        Map<String, Object> response = new HashMap<>();

        response.put("timestamp", LocalDateTime.now());
        response.put("status", 404);
        response.put("error", "Not Found");
        response.put("message", ex.getMessage());
        response.put("path", request.getRequestURI());

        return new ResponseEntity<>(
                response,
                HttpStatus.NOT_FOUND
        );
    }

    // Handle invalid argument exceptions
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgumentException(
            IllegalArgumentException ex, HttpServletRequest request) {

        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now());
        response.put("status", 400);
        response.put("error", "Bad Request");
        response.put("message", ex.getMessage());
        response.put("path", request.getRequestURI());

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    // Handle unexpected errors (500 Internal Server Error)
    // Handle unexpected errors (500 Internal Server Error)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneralException(
            Exception ex,
            HttpServletRequest request) {

        // Print the actual error in IntelliJ console
        logger.error("Unexpected error occurred at: {}", request.getRequestURI(), ex);

        Map<String, Object> response = new HashMap<>();

        response.put("timestamp", LocalDateTime.now());
        response.put("status", 500);
        response.put("error", "Internal Server Error");
        response.put("message", "An unexpected error occurred");
        response.put("path", request.getRequestURI());

        return new ResponseEntity<>(
                response,
                HttpStatus.INTERNAL_SERVER_ERROR
        );
    }

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

}
```

---

# 7. CRUD Operations

The application implements the four main CRUD operations.

| Operation | HTTP Method | Endpoint | Description |
|---|---|---|---|
| Create | POST | `/users` | Register a new user |
| Read | GET | `/users` | Retrieve all users |
| Update | PUT | `/users/{id}` | Update an existing user |
| Delete | DELETE | `/users/{id}` | Delete an existing user |

### 7.1 Create – Add User

- Enter the required user information.
- Submit the registration form.
- Angular sends a POST request to Spring Boot.
- Spring Boot saves the new user in PostgreSQL.
- The user list refreshes after successful registration.
- A custom success popup is displayed.

### 7.2 Read – Display Users

- Angular sends a GET request.
- Spring Boot retrieves user records from PostgreSQL.
- The returned records are displayed in the Angular user table.
- Users can refresh the displayed records.

### 7.3 Update – Edit User

- Select the Edit button for a user.
- The edit form is automatically populated with the selected user's information.
- Modify the required information.
- Click Save Changes.
- Angular sends a PUT request to Spring Boot.
- The existing user record is updated in PostgreSQL.
- The existing password is preserved when it is not being changed.
- A custom success popup confirms the update.

### 7.4 Delete – Remove User

- Select the Delete button for a user.
- A custom confirmation popup appears.
- Confirm or cancel the deletion.
- If confirmed, Angular sends a DELETE request.
- Spring Boot removes the selected record from PostgreSQL.
- The user list refreshes after successful deletion.
- A custom success popup confirms the deletion.

---

# 8. User Interface Enhancements

The updated project introduces several improvements to the original interface.

### 8.1 Custom Success Popup

A reusable success popup is implemented for:

- Successful user registration.
- Successful user updates.
- Successful user deletion.

The popup displays a dynamic title and message according to the completed operation.

### 8.2 Delete Confirmation Popup

A custom confirmation popup is displayed before deleting a user.

It provides two actions:

- **Cancel** – Closes the popup without deleting the user.
- **Yes, Delete** – Confirms and executes the deletion.

### 8.3 Automatic Scrolling

Automatic scrolling improves navigation within the user management page.

- Clicking Edit scrolls to the Edit User form.
- Cancelling an edit returns the page to the top.
- Saving changes returns the page to the top.
- Closing the success popup returns the page to the top.
- Cancelling delete confirmation returns the page to the top.

### 8.4 Responsive Interface

The interface includes responsive styling to support different screen sizes.

The design maintains a consistent navy, blue, white, and grey colour scheme.

---

# 9. Issues Encountered and Solutions

| No. | Issue | Solution |
|---|---|---|
| 1 | PUT request returned HTTP 400 during user updates. | Removed `@Valid` from the PUT request body because the update form does not submit the existing password, which must be preserved. |
| 2 | DELETE operation succeeded in the database but Angular displayed an error. | Configured the Angular DELETE request with `responseType: 'text'` to match the backend response. |
| 3 | Browser confirmation dialog was used for deletion. | Implemented a custom Angular delete confirmation popup. |
| 4 | Basic notifications did not provide consistent feedback. | Implemented a reusable success popup for Add, Update, and Delete operations. |
| 5 | Users needed to navigate manually to the edit form. | Implemented automatic scrolling when the Edit button is selected. |
| 6 | Users needed to navigate manually after cancelling or saving. | Implemented automatic scrolling back to the top of the page. |

---

# 10. API Configuration

### Angular Frontend

```text
http://localhost:4200
```

### Spring Boot Backend

```text
http://localhost:8080
```

### User REST API

```text
http://localhost:8080/users
```

---

# 11. Database Configuration

| Configuration | Value |
|---|---|
| Database Management System | PostgreSQL |
| Database Name | `userlist` |
| Backend Port | `8080` |
| Frontend Port | `4200` |

The database connection is configured in the Spring Boot `application.properties` file.

---

# 12. Running the Application

## 12.1 Start PostgreSQL

Ensure that the PostgreSQL database server is running and the `userlist` database is available.

## 12.2 Start the Spring Boot Backend

1. Open the backend project in IntelliJ IDEA.
2. Check the database connection in `application.properties`.
3. Ensure the required dependencies are installed.
4. Run the Spring Boot application.
5. Confirm that the application starts on port `8080`.

## 12.3 Start the Angular Frontend

1. Open the Angular project in Visual Studio Code.
2. Open the integrated terminal.
3. Navigate to the Angular project directory.
4. Install the project dependencies if necessary.

```bash
npm install
```

5. Start the Angular development server.

```bash
ng serve
```

6. Open the application in your browser.

```text
http://localhost:4200
```

---

# 13. Project Structure

## 13.1 Angular Frontend

```text
angular-springboot-update_deleterecord/
│
├── src/
│   └── app/
│       ├── add-user/
│       │
│       ├── user-list/
│       │   ├── user-list.ts
│       │   ├── user-list.html
│       │   └── user-list.css
│       │
│       ├── models/
│       │   └── user.ts
│       │
│       └── user.service.ts
│
├── package.json
├── angular.json
└── README.md
```

## 13.2 Spring Boot Backend

```text
UserListDemo/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── my/
│       │       └── junhang/
│       │           └── userlistdemo/
│       │               ├── controller/
│       │               │   └── UserController.java
│       │               │
│       │               ├── model/
│       │               │   └── User.java
│       │               │
│       │               ├── repository/
│       │               │   └── UserRepository.java
│       │               │
│       │               ├── dto/
│       │               │   └── UserResponse.java
│       │               │
│       │               └── exception/
│       │
│       └── resources/
│           └── application.properties
│
└── pom.xml
```

---

# 14. Testing and Verification

The following functionality has been implemented and tested during development.

| No. | Test Case | Expected Result | Status |
|---|---|---|---|
| 1 | Retrieve users | User records displayed successfully | Passed |
| 2 | Register a new user | New user saved successfully | Passed |
| 3 | Add success popup | Success notification displayed | Passed |
| 4 | Open Edit User form | Selected user's information populated | Passed |
| 5 | Update user information | Existing user record updated | Passed |
| 6 | Update success popup | Success notification displayed | Passed |
| 7 | Cancel editing | Edit form closed and page returned to top | Passed |
| 8 | Open Delete confirmation | Confirmation popup displayed | Passed |
| 9 | Cancel deletion | User remains in the database | Passed |
| 10 | Confirm deletion | Selected user deleted successfully | Passed |
| 11 | Delete success popup | Success notification displayed | Passed |
| 12 | Cancel delete confirmation | Page returned to top | Passed |

---

# 15. Conclusion

This project extends the original Angular and Spring Boot tutorial by introducing additional user management functionality through a complete CRUD implementation.

The updated application demonstrates the integration of Angular with Spring Boot REST APIs and PostgreSQL database operations.

It also provides practical experience in Angular Signals, HTTP communication, form handling, backend request processing, database interaction, custom popup notifications, and frontend navigation.

Through this project, the original user registration application has been extended into a more complete user management system.
