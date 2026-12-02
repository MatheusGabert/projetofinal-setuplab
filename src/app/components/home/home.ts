import { afterRenderEffect, Component, inject } from '@angular/core';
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
            this.compService.componentesComprados(configuracaoId),
            this.compService.componentesPendentes(configuracaoId),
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
