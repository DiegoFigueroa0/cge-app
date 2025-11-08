import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MedidoresService, Medidor } from '../../services/medidores.service';
import { ClientesService, Cliente } from '../../services/clientes.service';

@Component({
  selector: 'app-medidores-list',
  standalone: true,
  imports: [CommonModule, RouterLink, MatTableModule, MatButtonModule, MatIconModule, MatSnackBarModule],
  templateUrl: './medidores-list.component.html'
})
export class MedidoresListComponent implements OnInit {
  private svc = inject(MedidoresService);
  private clientesSvc = inject(ClientesService);
  private snack = inject(MatSnackBar);
  private router = inject(Router);

  displayedColumns: string[] = ['codigo', 'cliente', 'direccion', 'estado', 'acciones'];
  data: Medidor[] = [];
  clientesMap = new Map<number, string>();

  ngOnInit(): void {
    // Cargar clientes para mostrar nombres en la tabla
    this.clientesSvc.listar('', 0, 500).subscribe({
      next: (cs: Cliente[]) => {
        cs.forEach((c: Cliente) => this.clientesMap.set(c.id_cliente, c.nombre_razon));
        this.cargar();
      },
      error: (_e: any) => this.cargar()
    });
  }

  cargar() {
    this.svc.listar().subscribe({
      next: (d: Medidor[]) => this.data = d,
      error: (e: any) => this.snack.open(e?.error?.detail || 'Error al listar medidores', 'Cerrar', { duration: 3000 })
    });
  }

  crear() {
    this.router.navigate(['/medidores/nuevo']);
  }

  editar(m: Medidor) {
    this.router.navigate(['/medidores/editar', m.id_medidor]);
  }

  eliminar(m: Medidor) {
    if (!confirm(`¿Eliminar medidor ${m.codigo_medidor}?`)) return;
    this.svc.eliminar(m.id_medidor).subscribe({
      next: (_: any) => { this.snack.open('Eliminado', 'OK', { duration: 2000 }); this.cargar(); },
      error: (e: any) => this.snack.open(e?.error?.detail || 'No se pudo eliminar', 'Cerrar', { duration: 3000 })
    });
  }

  nombreCliente(id: number): string {
    return this.clientesMap.get(id) || `ID ${id}`;
  }
}
