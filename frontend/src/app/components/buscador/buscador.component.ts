import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';

@Component({
  selector: 'app-buscador',
  standalone: true,
  templateUrl: './buscador.component.html',
  styleUrl: './buscador.component.css',
})
export class BuscadorComponent {

  @Input() texto = '';
  @Input() ayuda = 'Buscar perfume o marca';

  @Output() textoChange = new EventEmitter<string>();

}