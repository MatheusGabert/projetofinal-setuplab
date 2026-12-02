import { afterRenderEffect, Component, computed, inject } from '@angular/core';
import { ConfiguracaoService } from '../../services/configuracao-service';
import { ComponentesService } from '../../services/componentes-service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',

  styleUrl: './home.css',
})
export class Home {
  configService = inject(ConfiguracaoService);
  compService = inject(ComponentesService);

  // Indicadores gerais

  totalConfiguracoes() {
    return this.configService.configs().length;
  }

 // Soma o valor dos componentes que já foram comprados em todas as configurações
  totalInvestido = computed(() => {
  return this.compService.comps()
    .filter((comp) => comp.comprado)
    .reduce((total, comp) => total + comp.preco, 0); //reduce  transforma um array em um único valor
});

  // Soma o orçamento definido para todas as configurações
  totalOrcamento = computed(() => {
    return this.configService.configs().reduce((total, config) => total + config.orcamento, 0);
  });

// Calcula quanto ainda resta do orçamento total
  orcamentoRestante =computed(() => {
    return this.totalOrcamento() - this.totalInvestido();
  });

  // Indicadores individuais

  // Retorna todos os componentes pertencentes a uma configuração específica
  componentesDaConfig(configuracaoId: number) {
    return this.compService.comps().filter((comp) => comp.configuracaoId === configuracaoId);
  }

  // Soma o valor dos componentes comprados de uma configuração específica
  totalInvestidoConfig(configuracaoId: number) {
    return this.componentesDaConfig(configuracaoId)
      .filter((comp) => comp.comprado)
      .reduce((total, comp) => total + comp.preco, 0);
  }

  // Conta quantos componentes já foram comprados em uma configuração
  componentesComprados(configuracaoId: number) {
    return this.componentesDaConfig(configuracaoId).filter((comp) => comp.comprado).length;
  }

  // Conta quantos componentes ainda estão pendentes de compra
  componentesPendentes(configuracaoId: number) {
    return this.componentesDaConfig(configuracaoId).filter((comp) => !comp.comprado).length;
  }

// Calcula a porcentagem de componentes comprados em relação ao total
  progressoCompras(configuracaoId: number) {
    const total = this.componentesDaConfig(configuracaoId).length;

    if (total === 0) {
      return 0;
    }

    return Math.round((this.componentesComprados(configuracaoId) / total) * 100);
  }

  // Calcula quanto resta do orçamento de uma configuração específica
  orcamentoRestanteConfig(orcamento: number, configuracaoId: number) {
    return orcamento - this.totalInvestidoConfig(configuracaoId);
  }


//grafico do progresso


  constructor() {
    //executa o código depois que o Angular termina de renderizar a tela.
    afterRenderEffect(() => {
    // Observa as alterações nas configurações
    const configuracoes = this.configService.configs();

    // Observa as alterações nos componentes
    this.compService.comps();

    // Cria ou atualiza os gráficos de cada configuração
    configuracoes.forEach((configuracao) => {
      this.criarGrafico(configuracao.id!);
    });
  });
  }

  criarGrafico(configuracaoId: number) {
    const canvas = document.getElementById(`grafico-${configuracaoId}`) as HTMLCanvasElement; // Busca o canvas no HTML pelo ID da configuração

    // Define os nomes e as quantidades que serão exibidas no gráfico
    const dados = {
      labels: ['Comprados', 'Pendentes'], //nomes
      datasets: [
        {
          //dados
          data: [
            this.componentesComprados(configuracaoId),
            this.componentesPendentes(configuracaoId),
          ],
          backgroundColor: ['#6254d9', '#e8eaf8'], //cor correspondente a cada dado
          borderWidth: 0,
        },
      ],
    };

    //verifica se o elemento foi encontrado antes de tentar criar o gráfico e logo abaixo cria o grafico de acordo com o tipo e dados ali colocados
    if (canvas) {

      // Verifica se já existe um gráfico no canvas e o remove antes de criar outro
      const graficoExistente = Chart.getChart(canvas);

      if (graficoExistente) {
        graficoExistente.destroy();
      }

      // Cria o gráfico de rosca utilizando os dados definidos
      new Chart(canvas, {
        type: 'doughnut',
        data: dados,
      });
    }
  }
}
