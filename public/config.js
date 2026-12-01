// TUDO que você troca com mais frequência fica aqui.
window.CONFIG = {
  video: {
    youtubeId: '',          // ex.: 'dQw4w9WgXcQ' (só o código do vídeo)
    arquivo: 'assets/apresentacao.mp4',         // arquivo MP4 dentro de public/
    abrirAposSegundos: 45   // segundos depois de abrir a página; o vídeo só aparece neste pop-up
  },
  fotos: {
    capaVideo: '',          // ex.: 'assets/capa-video.jpg'
    alunos: ['', '', '', '', '', '']  // ex.: 'assets/aluno1.jpg'
  },
  precos: {
    cheio: 497,
    oferta: 197,
    finalDaPagina: 167,     // liberado para quem rola até o fim (dentro do prazo)
    upsell: 97,
    downsell: 37
  },
  parcelas: 12,
  // Links de pagamento reais (Hotmart, Kiwify, Mercado Pago...). Vazio = modo demonstração.
  // Há um link para cada combinação de preço do curso e extra escolhido.
  checkout: {
    // cheio: '', oferta: '', oferta_upsell: '', oferta_downsell: '',
    // final: '', final_upsell: '', final_downsell: '', cheio_upsell: '', cheio_downsell: ''
  },
  // Usado só quando a página roda SEM o server.js (hospedagem estática).
  servicoDeIp: 'https://api.ipify.org?format=json'
};
