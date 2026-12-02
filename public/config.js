// TUDO que você troca com mais frequência fica aqui.
window.CONFIG = {
  video: {
    youtubeId: '',          // ex.: 'dQw4w9WgXcQ' (só o código do vídeo)
    arquivo: 'assets/apresentacao.mp4',         // arquivo MP4 dentro de public/
    abrirAposSegundos: 45   // segundos depois de abrir a página; o vídeo só aparece neste pop-up
  },
  fotos: { capaVideo: '' }, // ex.: 'assets/capa-video.jpg'
  // Valores da pré-venda (iguais aos do site oficial). "final" é o desconto extra de quem chega ao fim da página.
  // "combo" é o preço do curso quando entra como extra na compra do outro.
  cursos: {
    mei:     { nome: 'Especialista em MEI', cheio: 200, oferta: 99.9, final: 89.9, combo: 79.9, parcelas: 3, lancamento: '10/01/2027' },
    simples: { nome: 'Simples Nacional: Teoria e Prática', cheio: 400, oferta: 199.9, final: 179.9, combo: 169.9, parcelas: 5, lancamento: '20/01/2027' }
  },
  extra: { nome: 'Pacote de planilhas e checklists', preco: 19.9 },
  // Links de pagamento reais. Vazio = modo demonstração (nenhuma cobrança).
  // Os links do site oficial (Cakto) valem só para o preço de pré-venda do curso, sem extras nem desconto da página:
  //   mei:     https://pay.cakto.com.br/g3f52ub_1391058
  //   simples: https://pay.cakto.com.br/4b28fa5_1391070
  checkout: {},
  // Usado só quando a página roda SEM o server.js (hospedagem estática).
  servicoDeIp: 'https://api.ipify.org?format=json'
};
