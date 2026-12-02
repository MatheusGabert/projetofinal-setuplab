import { inject, Service, signal } from '@angular/core';
import { Configuracao } from '../models/configuracao-model';
import { DbService } from './db-service';
import { ComponentesService } from './componentes-service';
import { Componentes } from '../models/componentes-model';
import { Categoria } from '../models/categoria';

@Service()
export class ConfiguracaoService {
  dbService = inject(DbService);

  compService = inject(ComponentesService);

  private configsSignal = signal<Configuracao[]>([]);
  configs = this.configsSignal.asReadonly();

  constructor() {
    this.dbService.configs.toArray().then((configs) => {
      this.configsSignal.set(configs);
//*
      // Cria os dados de exemplo somente se não houver configurações
    if (configs.length === 0) {
      const novaConfig: Configuracao = {
        nome: 'PC Gamer Intermediário',
        finalidade: 'Jogos e uso diário',
        orcamento: 5000,
        dataCriacao: new Date().toLocaleDateString(),
      };

      // Primeiro cadastra a configuração
      this.cadastrarConfig(novaConfig).then(() => {

        // Depois cria os componentes vinculados a ela
        const componentes: Componentes[] = [
          { nome: 'Ryzen 5 5600', categoria: Categoria.PROCESSADOR, marca: 'AMD', preco: 750, comprado: true, configuracaoId: novaConfig.id! },
          { nome: 'B550M', categoria: Categoria.PLACAMAE, marca: 'Gigabyte', preco: 650, comprado: true, configuracaoId: novaConfig.id! },
          { nome: '16 GB DDR4', categoria: Categoria.MEMORIARAM, marca: 'Kingston', preco: 280, comprado: true, configuracaoId: novaConfig.id! },
          { nome: 'RTX 4060', categoria: Categoria.PLACADEVIDEO, marca: 'NVIDIA', preco: 2000, comprado: false, configuracaoId: novaConfig.id! },
          { nome: 'SSD NVMe 1 TB', categoria: Categoria.SSD, marca: 'Kingston', preco: 400, comprado: true, configuracaoId: novaConfig.id! },
          { nome: '650 W 80 Plus', categoria: Categoria.FONTE, marca: 'Corsair', preco: 350, comprado: false, configuracaoId: novaConfig.id! },
          { nome: 'Mid Tower', categoria: Categoria.GABINETE, marca: 'AeroCool', preco: 300, comprado: false, configuracaoId: novaConfig.id! },
        ];

        // Espera todos os componentes serem cadastrados
        Promise.all(
          componentes.map((componente) =>
            this.compService.cadastrarComp(componente)
          )
        ).then(() => {
          // Atualiza o signal com os dados definitivos do banco
          this.compService.carregarComps();
        });
      });
    }//*/
    });
  }

  getConfig(id: number) {
    return this.dbService.configs.get(id);
  }

  cadastrarConfig(novaConfig: Configuracao) {
    return this.dbService.configs.add(novaConfig).then((novoId) => {
      novaConfig.id = novoId;
      this.configsSignal.update((configs) => [...configs, novaConfig]);
    });
  }

  atualizarConfig(id: number, nome: string, orcamento: number, finalidade: string) {
    return this.dbService.configs
      .update(id, { nome: nome, orcamento: orcamento, finalidade: finalidade })
      .then(() => this.dbService.configs.toArray())
      .then((configs) => this.configsSignal.set(configs));
  }

  removerConfig(id: number) {
   // Remove os componentes vinculados à configuração
  return this.compService.removerCompsConfig(id).then(() => {

    // Exclui a configuração do banco
    return this.dbService.configs.delete(id);

  }).then(() => {

    // Atualiza o signal de configurações
    this.configsSignal.update((configs) =>
      configs.filter((config) => config.id !== id)
    );

  });
  }

  //calculos

    // Conta quantas configurações existem
  totalConfiguracoes() {
    return this.configs().length;
  }

  // Soma o valor dos componentes que já foram comprados
  totalInvestido() {
    return this.compService.comps()
      .filter((comp) => comp.comprado)
      .reduce((total, comp) => total + comp.preco, 0);
  }

  // Soma o orçamento de todas as configurações
  totalOrcamento() {
    return this.configs()
      .reduce((total, config) => total + config.orcamento, 0);
  }

  // Calcula quanto resta do orçamento total
  orcamentoRestante() {
    return this.totalOrcamento() - this.totalInvestido();
  }

  // Soma os componentes comprados de uma configuração específica
  totalInvestidoConfig(configuracaoId: number) {
    return this.compService.getComp(configuracaoId)
      .filter((comp) => comp.comprado)
      .reduce((total, comp) => total + comp.preco, 0);
  }

  // Calcula quanto resta do orçamento de uma configuração
  orcamentoRestanteConfig(orcamento: number, configuracaoId: number) {
    return orcamento - this.totalInvestidoConfig(configuracaoId);
  }

}
