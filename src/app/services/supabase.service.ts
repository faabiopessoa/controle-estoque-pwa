import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, AuthChangeEvent, Session } from '@supabase/supabase-js'
import { environment } from '../../environments/enviroments';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  private supabase: SupabaseClient;

  constructor() { 
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseAnonKey
    );
  }

  get client(): SupabaseClient {
    return this.supabase;
  }

  signIn(username: string, password: string) {
    const email = username.includes('@') ? username : `${username}@kinta.local`;

    return this.supabase.auth.signInWithPassword({
      email,
      password,
    });
  }

  signOut() {
    return this.supabase.auth.signOut();
  }

  getSession() {
    return this.supabase.auth.getSession();
  }

  onAuthChange(callback: (event: AuthChangeEvent, session: Session | null) => void ) {
    return this.supabase.auth.onAuthStateChange(callback);
  }

  getProfile(userId: string) {
    return this.supabase.from('profiles').select('*').eq('id',userId).single();
  }
}
