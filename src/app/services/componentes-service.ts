import { inject, Service, signal } from '@angular/core';
import { DbService } from './db-service';
import { Componentes } from '../models/componentes-model';
import { Categoria } from '../models/categoria';

@Service()
export class ComponentesService {
  dbService = inject(DbService);

  private compsSignal  = signal<Componentes[]>([]);
  comps = this.compsSignal .asReadonly();

  constructor() {
    this.dbService.comps.toArray().then((comps) => {
      this.compsSignal.set(comps);
    });
  }

  carregarComps() {
  return this.dbService.comps.toArray().then((comps) => {
    this.compsSignal.set(comps);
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
      this.compsSignal.update((comps) => [...comps, novoComp]);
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
      .then((comps) => this.compsSignal.set(comps));
  }

  removerComps(id: number) {
    return this.dbService.comps.delete(id).then(() => {
      this.compsSignal.update((comps) => comps.filter((comp) => comp.id !== id));
    });
  }

  removerCompsConfig(configuracaoId: number) {
  return this.dbService.comps
    .where('configuracaoId')
    .equals(configuracaoId)
    .delete()
    .then(() => {
      // Atualiza o signal removendo os componentes da configuração
      this.compsSignal.update((comps) =>
        comps.filter((comp) => comp.configuracaoId !== configuracaoId)
      );
    });
  }

  //Calculos



  // Conta quantos componentes já foram comprados
  componentesComprados(configuracaoId: number) {
    return this.getComp(configuracaoId)
      .filter((comp) => comp.comprado).length;
  }

  // Conta quantos componentes ainda estão pendentes
  componentesPendentes(configuracaoId: number) {
    return this.getComp(configuracaoId)
      .filter((comp) => !comp.comprado).length;
  }

  // Calcula a porcentagem de componentes comprados
  progressoCompras(configuracaoId: number) {
    const total = this.getComp(configuracaoId).length;

    if (total === 0) return 0;

    return Math.round((this.componentesComprados(configuracaoId) / total) * 100);
  }

}
