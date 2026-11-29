import { inject, Service, signal } from '@angular/core';
import { DbService } from './db-service';
import { Componentes } from '../models/componentes-model';
import { Categoria } from '../models/categoria';

@Service()
export class ComponentesService {
  dbService = inject(DbService);

  private configsSignal = signal<Componentes[]>([]);
  comps = this.configsSignal.asReadonly();

  constructor() {
    this.dbService.comps.toArray().then((comps) => {
      this.configsSignal.set(comps);

      //config de exemplo, cadastrada automaticamente caso nao tenha nenhuma configuração cadastrada

      if (comps.length === 0) {
        this.dbService.configs.toArray().then((configs) => {
          const config = configs.find((config) => config.nome === 'PC Gamer Intermediário');

          if (config && config.id) {
            const componentes: Componentes[] = [
              {
                nome: 'Ryzen 5 5600',
                categoria: Categoria.PROCESSADOR,
                marca: 'AMD',
                preco: 750,
                comprado: true,
                configuracaoId: config.id,
              },
              {
                nome: 'B550M',
                categoria: Categoria.PLACAMAE,
                marca: 'Gigabyte',
                preco: 650,
                comprado: true,
                configuracaoId: config.id,
              },
              {
                nome: '16 GB DDR4',
                categoria: Categoria.MEMORIARAM,
                marca: 'Kingston',
                preco: 280,
                comprado: true,
                configuracaoId: config.id,
              },
              {
                nome: 'RTX 4060',
                categoria: Categoria.PLACADEVIDEO,
                marca: 'NVIDIA',
                preco: 2000,
                comprado: false,
                configuracaoId: config.id,
              },
              {
                nome: 'SSD NVMe 1 TB',
                categoria: Categoria.SSD,
                marca: 'Kingston',
                preco: 400,
                comprado: true,
                configuracaoId: config.id,
              },
              {
                nome: '650 W 80 Plus',
                categoria: Categoria.FONTE,
                marca: 'Corsair',
                preco: 350,
                comprado: false,
                configuracaoId: config.id,
              },
              {
                nome: 'Mid Tower',
                categoria: Categoria.GABINETE,
                marca: 'AeroCool',
                preco: 300,
                comprado: false,
                configuracaoId: config.id,
              },
            ];

            componentes.forEach((componente) => {
              this.cadastrarComp(componente);
            });
          }
        });
      }
    });
  }

  getComps(id: number) {
    return this.dbService.comps.get(id);
  }

  getComp(configuracaoId: number) {
    return this.comps().filter((comp) => comp.configuracaoId === configuracaoId);
  }

  cadastrarComp(novoComp: Componentes) {
    return this.dbService.comps.add(novoComp).then((novoId) => {
      novoComp.id = novoId;
      this.configsSignal.update((comps) => [...comps, novoComp]);
    });
  }

  atualizarComp(
    id: number,
    nome: string,
    categoria: Categoria,
    marca: string,
    preco: number,
    comprado: boolean,
    configuracaoId: number,
  ) {
    return this.dbService.comps
      .update(id, {
        nome: nome,
        categoria: categoria,
        marca: marca,
        preco: preco,
        comprado: comprado,
        configuracaoId: configuracaoId,
      })
      .then(() => this.dbService.comps.toArray())
      .then((comps) => this.configsSignal.set(comps));
  }

  removerComps(id: number) {
    return this.dbService.comps.delete(id).then(() => {
      this.configsSignal.update((comps) => comps.filter((comp) => comp.id !== id));
    });
  }
}
