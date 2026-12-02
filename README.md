# SetupLab — Sistema de Planejamento e Controle de Orçamento para Montagem de Computadores

## 1. Domínio

Aplicação para planejar e organizar configurações de computadores. O usuário cadastra configurações de PC e registra os componentes de cada uma, incluindo, nome, categoria, marca, preço e status de compra. A aplicação permite consultar, editar e remover configurações e componentes, acompanhar o orçamento disponível para cada montagem e visualizar o progresso de aquisição dos componentes.

## 2. Entidades

**Configuração**
- ID
- Nome
- Finalidade
- Orçamento
- Data de criação

**Componente**
- ID
- Nome
- Categoria
- Marca
- Preço
- Comprado (comprado ou pendente)
- ID da configuração relacionada

O relacionamento entre as entidades é de 1:N, onde uma configuração pode possuir vários componentes, enquanto cada componente pertence a uma única configuração.

## 3. Funcionalidades Adicionais

| Funcionalidade     | Descrição |
| --------            | ----------- |
| Análise financeira  | Calcula automaticamente o valor total dos componentes comprados de cada configuração e o saldo restante do orçamento disponível.|
| Progresso da montagem        | Permite marcar os componentes como “comprados” e exibe um gráfico com a quantidade de componentes comprados e pendentes, além do percentual de conclusão de cada configuração. |


## 4. Biblioteca externa

**Chart.js:** biblioteca utilizada para a criação de gráficos, permitindo visualizar o progresso das montagens por meio da representação dos componentes comprados e pendentes.

## 5. Instruções de execução

**Pré-requisitos:**
- Node.js instalado.
- npm instalado.

**Passos para executar:**

1. Clone o repositório:

```bash
git https://github.com/MatheusGabert/projetofinal-setuplab.git
```

2. Acesse a pasta do projeto:

```bash
cd projetofinal-setuplab
```

3. Instale as dependências:

```bash
npm install
```

4. Inicie a aplicação:

```bash
npx ng serve ou npm run ng serve
```

5. Acesse pelo navegador:

```text
http://localhost:4200
```
