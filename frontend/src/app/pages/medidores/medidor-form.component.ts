import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MedidoresService, MedidorCreate, Medidor } from '../../services/medidores.service';
import { ClientesService, Cliente } from '../../services/clientes.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-medidor-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatSlideToggleModule,
    MatButtonModule, MatSnackBarModule, MatSelectModule
  ],
  templateUrl: './medidor-form.component.html'
})
export class MedidorFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(MedidoresService);
  private clientesSvc = inject(ClientesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  id?: number;
  titulo = 'Nuevo Medidor';
  clientes: Cliente[] = [];

  form = this.fb.group({
    codigo_medidor: ['', [Validators.required, Validators.minLength(3)]],
    id_cliente: [null as unknown as number, [Validators.required]],
    direccion_suministro: ['', [Validators.required]],
    estado: [true]
  });

  ngOnInit(): void {
    // Poblar el select de clientes
    this.clientesSvc.listar('', 0, 500).subscribe({
      next: (cs: Cliente[]) => this.clientes = cs,
      error: (_e: any) => {}
    });

    // Si viene :id => modo edición
    this.id = Number(this.route.snapshot.paramMap.get('id')) || undefined;
    if (this.id) {
      this.titulo = 'Editar Medidor';
      // Activa esto cuando tengas GET /api/medidores/{id} en backend:
      // this.svc.get(this.id).subscribe({
      //   next: (m: Medidor) => this.form.patchValue(m as any),
      //   error: (e: any) => this.snack.open(e?.error?.detail || 'No se pudo cargar', 'Cerrar', { duration: 3000 })
      // });
    }
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snack.open('Revisa los campos', 'Cerrar', { duration: 2500 });
      return;
    }
    const payload: MedidorCreate = this.form.value as MedidorCreate;

    const req$: Observable<Medidor> = this.id
      ? this.svc.actualizar(this.id, payload)  // requiere PUT en backend
      : this.svc.crear(payload);

    req$.subscribe({
      next: (_: Medidor) => {
        this.snack.open('Guardado correctamente', 'OK', { duration: 2000 });
        this.router.navigate(['/medidores']);
      },
      error: (e: any) => this.snack.open(e?.error?.detail || 'Error al guardar', 'Cerrar', { duration: 3000 })
    });
  }
}
