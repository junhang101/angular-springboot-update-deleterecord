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
