import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { LoginComponent } from './pages/login/login.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ProdutosComponent } from './pages/produtos/produtos.component';
import { EntradaComponent } from './pages/entrada/entrada.component';
import { InventarioComponent } from './pages/inventario/inventario.component';
import { HistoricoComponent } from './pages/historico/historico.component';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full'},

    { path: 'login', component: LoginComponent},

    {
        path: '', 
        component: MainLayoutComponent,
        children: [
            { path: 'dashboard', component: DashboardComponent},
            { path: 'produtos', component: ProdutosComponent},
            { path: 'entrada', component: EntradaComponent},
            { path: 'inventario', component: InventarioComponent},
            { path: 'historico', component: HistoricoComponent},

            { path: '', redirectTo: 'dashboard', pathMatch: 'full'},
        ]
    },

    { path: '**', redirectTo: 'login'}
];
